import { BadRequestException, ConflictException, ForbiddenException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsDateString, IsIn, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { IsNull, LessThanOrEqual, Repository } from 'typeorm';
import { BookingsService } from '../bookings/bookings.service';
import { Booking, CareLog, CareTask, LOG_TYPES, LogType, User } from '../entities';
import { NotificationsService } from '../notifications/notifications.service';

export class CreateLogDto {
  @IsIn(LOG_TYPES) type: LogType;
  @IsOptional() @IsString() text?: string;
  @IsOptional() @IsString() photoUrl?: string;
  /** When the care happened; defaults to now. Offline clients send the capture time. */
  @IsOptional() @IsDateString() occurredAt?: string;
  /** Client-generated id so retried/offline syncs never duplicate a log. */
  @IsOptional() @IsString() clientId?: string;
}
export class SyncLogsDto {
  @IsArray() @ArrayMaxSize(200) @ValidateNested({ each: true }) @Type(() => CreateLogDto) logs: CreateLogDto[];
}
export class CreateTaskDto {
  @IsIn(LOG_TYPES) type: LogType;
  @IsString() title: string;
  @IsDateString() dueAt: string;
}

/** A task is "missed" once it is this far past due without a matching log. */
const GRACE_MS = 15 * 60_000;

@Injectable()
export class CareService {
  private log = new Logger('Care');
  private tz: string;

  constructor(
    @InjectRepository(CareLog) private logs: Repository<CareLog>,
    @InjectRepository(CareTask) private tasks: Repository<CareTask>,
    @InjectRepository(Booking) private bookings: Repository<Booking>,
    private bookingsSvc: BookingsService,
    private notifications: NotificationsService,
    config: ConfigService,
  ) { this.tz = config.get('APP_TIMEZONE') ?? 'Asia/Colombo'; }

  private async providerBooking(user: User, id: string) {
    const b = await this.bookingsSvc.getFor(user, id);
    if (b.provider.userId !== user.id) throw new ForbiddenException('Only the provider can write care logs and tasks');
    return b;
  }

  async addLog(user: User, bookingId: string, dto: CreateLogDto, notify = true) {
    const b = await this.providerBooking(user, bookingId);
    if (b.status !== 'checked_in') throw new ConflictException('Care logs can only be added while the pet is checked in');

    if (dto.clientId) {
      const dup = await this.logs.findOne({ where: { bookingId, clientId: dto.clientId } });
      if (dup) return { log: dup, duplicate: true };
    }
    const occurredAt = dto.occurredAt ? new Date(dto.occurredAt) : new Date();
    if (+occurredAt > Date.now() + 5 * 60_000) throw new BadRequestException('occurredAt is in the future');

    const log = await this.logs.save(this.logs.create({
      bookingId, loggedById: user.id, type: dto.type, text: dto.text ?? '', photoUrl: dto.photoUrl ?? null, occurredAt, clientId: dto.clientId ?? null,
    }));
    await this.completeTask(bookingId, log);
    if (notify) {
      await this.notifications.notify(b.ownerId, 'care.logged', `${b.pet.name}: ${dto.type}`, dto.text || `${dto.type} logged.`, { data: { bookingId, logId: log.id } });
    }
    return { log, duplicate: false };
  }

  /** Offline-tolerant batch upload: returns a per-entry result so the client can clear its queue. */
  async syncLogs(user: User, bookingId: string, dto: SyncLogsDto) {
    const results: { clientId?: string; ok: boolean; duplicate?: boolean; error?: string; id?: string }[] = [];
    for (const l of dto.logs) {
      try {
        const { log, duplicate } = await this.addLog(user, bookingId, l, false);
        results.push({ clientId: l.clientId, ok: true, duplicate, id: log.id });
      } catch (e) {
        results.push({ clientId: l.clientId, ok: false, error: (e as Error).message });
      }
    }
    const created = results.filter((r) => r.ok && !r.duplicate).length;
    if (created) {
      const b = await this.bookingsSvc.getFor(user, bookingId);
      await this.notifications.notify(b.ownerId, 'care.logged', `${b.pet.name}: ${created} new update${created > 1 ? 's' : ''}`, '', { data: { bookingId } });
    }
    return { results };
  }

  private async completeTask(bookingId: string, log: CareLog) {
    const task = await this.tasks.createQueryBuilder('t')
      .where('t."bookingId" = :bookingId AND t.type = :type AND t."completedLogId" IS NULL AND t."dueAt" <= :until', {
        bookingId, type: log.type, until: new Date(+log.occurredAt + 2 * 3600_000),
      })
      .orderBy('t."dueAt"', 'ASC').getOne();
    if (task) await this.tasks.update(task.id, { completedLogId: log.id });
  }

  async listLogs(user: User, bookingId: string, date?: string) {
    await this.bookingsSvc.getFor(user, bookingId);
    const qb = this.logs.createQueryBuilder('l').where('l."bookingId" = :bookingId', { bookingId }).orderBy('l."occurredAt"', 'DESC');
    if (date) qb.andWhere(`CAST(l."occurredAt" AT TIME ZONE :tz AS date) = :date`, { tz: this.tz, date });
    return qb.getMany();
  }

  async createTask(user: User, bookingId: string, dto: CreateTaskDto) {
    await this.providerBooking(user, bookingId);
    return this.tasks.save(this.tasks.create({ bookingId, type: dto.type, title: dto.title, dueAt: new Date(dto.dueAt) }));
  }

  async listTasks(user: User, bookingId: string, date?: string) {
    await this.bookingsSvc.getFor(user, bookingId);
    const qb = this.tasks.createQueryBuilder('t').where('t."bookingId" = :bookingId', { bookingId }).orderBy('t."dueAt"', 'ASC');
    if (date) qb.andWhere(`CAST(t."dueAt" AT TIME ZONE :tz AS date) = :date`, { tz: this.tz, date });
    const now = Date.now();
    return (await qb.getMany()).map((t) => ({ ...t, status: t.completedLogId ? 'done' : +t.dueAt + GRACE_MS < now ? 'missed' : 'pending' }));
  }

  /** Daily summary for owners: what happened, what was missed. */
  async summary(user: User, bookingId: string, date?: string) {
    const day = date ?? new Date().toLocaleDateString('en-CA', { timeZone: this.tz });
    const [logs, tasks] = await Promise.all([this.listLogs(user, bookingId, day), this.listTasks(user, bookingId, day)]);
    const counts = Object.fromEntries(LOG_TYPES.map((t) => [t, logs.filter((l) => l.type === t).length]));
    return {
      date: day, totalUpdates: logs.length, counts, photos: logs.filter((l) => l.photoUrl).map((l) => l.photoUrl),
      tasks: { done: tasks.filter((t) => t.status === 'done').length, pending: tasks.filter((t) => t.status === 'pending').length, missed: tasks.filter((t) => t.status === 'missed') },
      timeline: logs.slice().reverse(),
    };
  }

  /** Missed-task alerts: notify provider and owner once per overdue task. */
  @Cron(CronExpression.EVERY_MINUTE)
  async alertMissedTasks() {
    const overdue = await this.tasks.find({
      where: { completedLogId: IsNull(), alertedAt: IsNull(), dueAt: LessThanOrEqual(new Date(Date.now() - GRACE_MS)) },
      relations: { booking: { provider: true, pet: true } }, take: 200,
    });
    for (const t of overdue) {
      const claimed = await this.tasks.update({ id: t.id, alertedAt: IsNull() }, { alertedAt: new Date() });
      if (!claimed.affected || t.booking.status !== 'checked_in') continue;
      const data = { bookingId: t.bookingId, taskId: t.id };
      const body = `${t.title} for ${t.booking.pet.name} was due and hasn't been logged.`;
      await this.notifications.notify(t.booking.provider.userId, 'task.missed', 'Missed task', body, { data, urgent: true });
      await this.notifications.notify(t.booking.ownerId, 'task.missed', 'Missed task alert', body, { data, urgent: true });
      this.log.warn(`Missed task ${t.id} (${t.title})`);
    }
  }
}

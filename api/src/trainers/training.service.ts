import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsBoolean, IsDateString, IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';
import { Repository } from 'typeorm';
import { toDay } from '../common/dates';
import { Pet, Trainer, TrainingBooking, TrainingStatus, User } from '../entities';
import { NotificationsService } from '../notifications/notifications.service';

export class CreateTrainingDto {
  @IsUUID() trainerId: string;
  @IsUUID() petId: string;
  @IsString() programme: string;
  @IsString() mode: string;
  @IsDateString({ strict: true }) startDate: string;
  @IsInt() @Min(1) @Max(50) sessions: number;
  @IsOptional() @IsString() notes?: string;
}
export class TrainingPaymentDto { @IsBoolean() paid: boolean }

const TRANSITIONS: Record<string, { from: TrainingStatus[]; to: TrainingStatus; actor: 'trainer' | 'either' }> = {
  confirm: { from: ['requested'], to: 'confirmed', actor: 'trainer' },
  decline: { from: ['requested'], to: 'declined', actor: 'trainer' },
  complete: { from: ['confirmed'], to: 'completed', actor: 'trainer' },
  cancel: { from: ['requested', 'confirmed'], to: 'cancelled', actor: 'either' },
};
export type TrainingAction = keyof typeof TRANSITIONS;
export const isTrainingAction = (a: string): a is TrainingAction => a in TRANSITIONS;

const has = (list: string[], v: string) => list.some((x) => x.toLowerCase() === v.toLowerCase());

@Injectable()
export class TrainingService {
  constructor(
    @InjectRepository(TrainingBooking) private bookings: Repository<TrainingBooking>,
    @InjectRepository(Trainer) private trainers: Repository<Trainer>,
    @InjectRepository(Pet) private pets: Repository<Pet>,
    private notifications: NotificationsService,
  ) {}

  async create(owner: User, dto: CreateTrainingDto) {
    if (dto.startDate < toDay(new Date())) throw new BadRequestException('Start date is in the past');
    const trainer = await this.trainers.findOne({ where: { id: dto.trainerId, status: 'approved' } });
    if (!trainer) throw new NotFoundException('Trainer not found');
    if (!has(trainer.specialties, dto.programme)) throw new BadRequestException('Programme not offered by this trainer');
    if (!has(trainer.modes, dto.mode)) throw new BadRequestException('Session type not offered by this trainer');
    const pet = await this.pets.findOne({ where: { id: dto.petId, ownerId: owner.id } });
    if (!pet) throw new NotFoundException('Pet not found');
    if (trainer.species.length && !trainer.species.some((s) => s.toLowerCase().startsWith(pet.species.toLowerCase()))) {
      throw new BadRequestException(`${trainer.name} does not train ${pet.species}s`);
    }

    const booking = await this.bookings.save(this.bookings.create({
      ownerId: owner.id, trainerId: trainer.id, petId: pet.id, programme: dto.programme, mode: dto.mode,
      startDate: dto.startDate, sessions: dto.sessions, notes: dto.notes ?? '', total: dto.sessions * trainer.pricePerSession,
    }));
    await this.notifications.notify(trainer.userId, 'training.requested', 'New training request',
      `${owner.name} requested ${dto.sessions} × ${dto.programme} for ${pet.name} from ${dto.startDate}.`, { data: { trainingId: booking.id } });
    return booking;
  }

  /** Owners see their own requests, trainers theirs, admins all. */
  async list(user: User, status?: TrainingStatus) {
    const where: Record<string, unknown> = {};
    if (user.role === 'owner') where.ownerId = user.id;
    if (user.role === 'trainer') where.trainerId = (await this.trainers.findOneByOrFail({ userId: user.id })).id;
    if (status) where.status = status;
    return this.bookings.find({ where, relations: { trainer: true, pet: true, owner: true }, order: { createdAt: 'DESC' } });
  }

  async getFor(user: User, id: string) {
    const b = await this.bookings.findOne({ where: { id }, relations: { trainer: true, pet: true, owner: true } });
    const allowed = b && (user.role === 'admin' || b.ownerId === user.id || b.trainer.userId === user.id);
    if (!b || !allowed) throw new NotFoundException('Training booking not found');
    return b;
  }

  async transition(user: User, id: string, action: TrainingAction) {
    const t = TRANSITIONS[action];
    const b = await this.getFor(user, id);
    const isTrainer = b.trainer.userId === user.id;
    const isOwner = b.ownerId === user.id;
    if ((t.actor === 'trainer' && !isTrainer) || (t.actor === 'either' && !isTrainer && !isOwner)) {
      throw new ForbiddenException(`Only the ${t.actor === 'trainer' ? 'trainer' : 'owner or trainer'} can ${action} this request`);
    }
    if (!t.from.includes(b.status)) throw new ConflictException(`Cannot ${action} a request that is ${b.status}`);

    await this.bookings.save({ id: b.id, status: t.to });
    const [to, who] = isTrainer ? [b.ownerId, b.trainer.name] : [b.trainer.userId, b.owner.name];
    await this.notifications.notify(to, `training.${t.to}`, `Training request ${t.to}`, `${who}: ${b.programme} for ${b.pet.name}`, { data: { trainingId: b.id } });
    return { ...b, status: t.to };
  }

  /** Manual payment record, like boarding. */
  async setPaid(user: User, id: string, paid: boolean) {
    const b = await this.getFor(user, id);
    if (b.trainer.userId !== user.id) throw new ForbiddenException('Only the trainer records payments');
    const paidAt = paid ? new Date() : null;
    await this.bookings.save({ id: b.id, paid, paidAt });
    return { ...b, paid, paidAt };
  }
}

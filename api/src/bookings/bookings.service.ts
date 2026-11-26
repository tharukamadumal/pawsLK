import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsBoolean, IsDateString, IsIn, IsOptional, IsString, IsUUID } from 'class-validator';
import { Repository } from 'typeorm';
import { occupiedDates, toDay, units } from '../common/dates';
import { Booking, BookingStatus, Incident, Pet, Provider, User } from '../entities';
import { NotificationsService } from '../notifications/notifications.service';
import { ProvidersService } from '../providers/providers.service';

export class CreateBookingDto {
  @IsUUID() providerId: string;
  @IsUUID() petId: string;
  @IsString() service: string;
  @IsDateString({ strict: true }) from: string;
  @IsDateString({ strict: true }) to: string;
  @IsOptional() @IsString() notes?: string;
  /** Terms of Service + photo/video consent, as shown in the booking form. */
  @IsBoolean() consent: boolean;
}
export class IncidentDto {
  @IsIn(['Low', 'Medium', 'High']) severity: Incident['severity'];
  @IsString() summary: string;
}
export class PaymentDto { @IsBoolean() paid: boolean }

const TRANSITIONS: Record<string, { from: BookingStatus[]; to: BookingStatus; actor: 'provider' | 'owner' | 'either' }> = {
  confirm: { from: ['requested'], to: 'confirmed', actor: 'provider' },
  decline: { from: ['requested'], to: 'declined', actor: 'provider' },
  'check-in': { from: ['confirmed'], to: 'checked_in', actor: 'provider' },
  complete: { from: ['checked_in'], to: 'completed', actor: 'provider' },
  cancel: { from: ['requested', 'confirmed'], to: 'cancelled', actor: 'either' },
};
export type Action = keyof typeof TRANSITIONS;
export const isAction = (a: string): a is Action => a in TRANSITIONS;

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking) private bookings: Repository<Booking>,
    @InjectRepository(Provider) private providers: Repository<Provider>,
    @InjectRepository(Pet) private pets: Repository<Pet>,
    @InjectRepository(Incident) private incidents: Repository<Incident>,
    private providersSvc: ProvidersService,
    private notifications: NotificationsService,
  ) {}

  async create(owner: User, dto: CreateBookingDto) {
    if (!dto.consent) throw new BadRequestException('Terms of Service and photo/video consent are required');
    if (dto.to < dto.from) throw new BadRequestException('"to" must not be before "from"');
    if (dto.from < toDay(new Date())) throw new BadRequestException('Start date is in the past');
    const provider = await this.providers.findOne({ where: { id: dto.providerId, status: 'approved' } });
    if (!provider) throw new NotFoundException('Provider not found');
    if (!provider.services.includes(dto.service)) throw new BadRequestException('Service not offered by this provider');
    const pet = await this.pets.findOne({ where: { id: dto.petId, ownerId: owner.id } });
    if (!pet) throw new NotFoundException('Pet not found');
    if (provider.species.length && !provider.species.some((s) => s.toLowerCase().startsWith(pet.species.toLowerCase()))) {
      throw new BadRequestException(`${provider.name} does not take ${pet.species}s`);
    }
    await this.assertCapacity(provider.id, dto.from, dto.to);

    const booking = await this.bookings.save(this.bookings.create({
      ownerId: owner.id, providerId: provider.id, petId: pet.id, service: dto.service, fromDate: dto.from, toDate: dto.to,
      notes: dto.notes ?? '', total: units(dto.from, dto.to) * provider.price, consentAcceptedAt: new Date(),
    }));
    await this.notifications.notify(provider.userId, 'booking.requested', 'New booking request',
      `${owner.name} requested ${dto.service} for ${pet.name} (${dto.from} – ${dto.to}).`, { data: { bookingId: booking.id } });
    return booking;
  }

  private async assertCapacity(providerId: string, from: string, to: string) {
    const days = occupiedDates(from, to);
    const rem = await this.providersSvc.remaining(providerId, days[0], days[days.length - 1]);
    const full = rem.filter((r) => days.includes(r.date) && r.available < 1);
    if (full.length) throw new ConflictException(`No availability on ${full.map((f) => f.date).join(', ')}`);
  }

  /** Bookings the user may see: owners their own, providers their listing's, admins all. */
  async list(user: User, status?: BookingStatus) {
    const where: Record<string, unknown> = {};
    if (user.role === 'owner') where.ownerId = user.id;
    if (user.role === 'provider') where.providerId = (await this.providers.findOneByOrFail({ userId: user.id })).id;
    if (status) where.status = status;
    return this.bookings.find({ where, relations: { provider: true, pet: true, owner: true }, order: { createdAt: 'DESC' } });
  }

  /** Loads a booking and enforces that `user` is a participant (or admin). */
  async getFor(user: User, id: string, relations = { provider: true, pet: true, owner: true } as Record<string, boolean>) {
    const b = await this.bookings.findOne({ where: { id }, relations: { ...relations, provider: true } });
    if (!b) throw new NotFoundException('Booking not found');
    const allowed = user.role === 'admin' || b.ownerId === user.id || b.provider.userId === user.id;
    if (!allowed) throw new NotFoundException('Booking not found');
    return b;
  }

  async transition(user: User, id: string, action: Action) {
    const t = TRANSITIONS[action];
    const b = await this.getFor(user, id);
    const isProvider = b.provider.userId === user.id;
    const isOwner = b.ownerId === user.id;
    if ((t.actor === 'provider' && !isProvider) || (t.actor === 'owner' && !isOwner) || (t.actor === 'either' && !isProvider && !isOwner)) {
      throw new ForbiddenException(`Only the ${t.actor} can ${action} a booking`);
    }
    if (!t.from.includes(b.status)) throw new ConflictException(`Cannot ${action} a booking that is ${b.status}`);
    if (action === 'confirm') await this.assertCapacity(b.providerId, b.fromDate, b.toDate);

    b.status = t.to;
    await this.bookings.save({ id: b.id, status: b.status });
    const [recipient, who] = isProvider ? [b.ownerId, b.provider.name] : [b.provider.userId, b.owner.name];
    await this.notifications.notify(recipient, `booking.${t.to}`, `Booking ${t.to.replace('_', ' ')}`,
      `${who}: ${b.pet.name} · ${b.fromDate} – ${b.toDate}`, { data: { bookingId: b.id }, urgent: action === 'complete' });
    return b;
  }

  /** Manual/offline payment record — provider marks cash/bank payments as received. */
  async setPaid(user: User, id: string, paid: boolean) {
    const b = await this.getFor(user, id);
    if (b.provider.userId !== user.id) throw new ForbiddenException('Only the provider records payments');
    await this.bookings.save({ id: b.id, paid, paidAt: paid ? new Date() : null });
    return { ...b, paid, paidAt: paid ? new Date() : null };
  }

  /** Pet profile shared with the provider once the booking is confirmed. */
  async sharedPet(user: User, id: string) {
    const b = await this.getFor(user, id);
    if (b.provider.userId === user.id && b.status === 'requested') throw new ForbiddenException('Pet profile is shared once you confirm the booking');
    return b.pet;
  }

  async reportIncident(user: User, id: string, dto: IncidentDto) {
    const b = await this.getFor(user, id);
    const inc = await this.incidents.save(this.incidents.create({ ...dto, bookingId: b.id, reportedById: user.id }));
    const other = b.ownerId === user.id ? b.provider.userId : b.ownerId;
    await this.notifications.notify(other, 'incident.reported', 'Incident reported', dto.summary, { data: { bookingId: b.id, incidentId: inc.id }, urgent: dto.severity === 'High' });
    return inc;
  }

  async listIncidents(user: User, id: string) {
    const b = await this.getFor(user, id);
    return this.incidents.find({ where: { bookingId: b.id }, order: { createdAt: 'DESC' } });
  }
}

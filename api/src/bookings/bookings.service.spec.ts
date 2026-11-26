import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { mockRepo, user } from '../testing';
import { BookingsService, CreateBookingDto, isAction } from './bookings.service';

const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

describe('BookingsService', () => {
  const bookings = mockRepo(); const providers = mockRepo(); const pets = mockRepo(); const incidents = mockRepo();
  const providersSvc = { remaining: vi.fn() };
  const notifications = { notify: vi.fn() };
  const svc = new BookingsService(bookings as any, providers as any, pets as any, incidents as any, providersSvc as any, notifications as any);

  const owner = user({ id: 'o1', name: 'Olive' });
  const providerUser = user({ id: 'pu1', role: 'provider' });
  const provider = { id: 'p1', userId: 'pu1', name: 'Happy', price: 1000, services: ['Boarding'], species: ['Dogs'] };
  const dto: CreateBookingDto = { providerId: 'p1', petId: 'pet1', service: 'Boarding', from: day(1), to: day(3), consent: true };
  const stored = (over: Record<string, unknown> = {}) => ({ id: 'b1', ownerId: 'o1', providerId: 'p1', status: 'requested', fromDate: day(1), toDate: day(3), provider, owner, pet: { name: 'Bruno' }, ...over });

  beforeEach(() => {
    vi.clearAllMocks();
    providers.findOne.mockResolvedValue(provider);
    pets.findOne.mockResolvedValue({ id: 'pet1', name: 'Bruno', species: 'Dog' });
    providersSvc.remaining.mockResolvedValue([{ date: day(1), available: 1 }, { date: day(2), available: 1 }]);
  });

  describe('create', () => {
    it('requires consent', async () => { await expect(svc.create(owner, { ...dto, consent: false })).rejects.toThrow(BadRequestException); });
    it('rejects end before start', async () => { await expect(svc.create(owner, { ...dto, to: day(0) })).rejects.toThrow('must not be before'); });
    it('rejects past start dates', async () => { await expect(svc.create(owner, { ...dto, from: day(-2), to: day(-1) })).rejects.toThrow('past'); });
    it('rejects unknown provider', async () => { providers.findOne.mockResolvedValue(null); await expect(svc.create(owner, dto)).rejects.toThrow(NotFoundException); });
    it('rejects a service the provider does not offer', async () => { await expect(svc.create(owner, { ...dto, service: 'Spa' })).rejects.toThrow('Service not offered'); });
    it('rejects a pet that is not the owner’s', async () => { pets.findOne.mockResolvedValue(null); await expect(svc.create(owner, dto)).rejects.toThrow(NotFoundException); });
    it('rejects a species the provider does not take', async () => {
      pets.findOne.mockResolvedValue({ id: 'pet1', name: 'Luna', species: 'Cat' });
      await expect(svc.create(owner, dto)).rejects.toThrow('does not take');
    });
    it('rejects when a day is full', async () => {
      providersSvc.remaining.mockResolvedValue([{ date: day(1), available: 0 }, { date: day(2), available: 1 }]);
      await expect(svc.create(owner, dto)).rejects.toThrow(ConflictException);
    });
    it('saves with server-side total and notifies the provider', async () => {
      const b = await svc.create(owner, dto);
      expect(b).toMatchObject({ ownerId: 'o1', providerId: 'p1', total: 2000 }); // 2 nights × 1000
      expect(notifications.notify).toHaveBeenCalledWith('pu1', 'booking.requested', expect.any(String), expect.any(String), expect.anything());
    });
    it('treats a same-day booking as one unit', async () => {
      providersSvc.remaining.mockResolvedValue([{ date: day(1), available: 1 }]);
      expect((await svc.create(owner, { ...dto, to: day(1) })).total).toBe(1000);
    });
  });

  describe('list', () => {
    beforeEach(() => bookings.find.mockResolvedValue([]));
    it('scopes owners to their bookings', async () => {
      await svc.list(owner);
      expect(bookings.find.mock.calls[0][0].where).toEqual({ ownerId: 'o1' });
    });
    it('scopes providers to their listing', async () => {
      providers.findOneByOrFail.mockResolvedValue({ id: 'p1' });
      await svc.list(providerUser, 'confirmed');
      expect(bookings.find.mock.calls[0][0].where).toEqual({ providerId: 'p1', status: 'confirmed' });
    });
    it('shows admins everything', async () => {
      await svc.list(user({ role: 'admin' }));
      expect(bookings.find.mock.calls[0][0].where).toEqual({});
    });
  });

  describe('getFor', () => {
    it('hides missing bookings', async () => {
      bookings.findOne.mockResolvedValue(null);
      await expect(svc.getFor(owner, 'b1')).rejects.toThrow(NotFoundException);
    });
    it('hides bookings from non-participants', async () => {
      bookings.findOne.mockResolvedValue(stored());
      await expect(svc.getFor(user({ id: 'x' }), 'b1')).rejects.toThrow(NotFoundException);
    });
    it('allows owner, provider and admin', async () => {
      bookings.findOne.mockResolvedValue(stored());
      for (const u of [owner, providerUser, user({ id: 'a', role: 'admin' })]) expect((await svc.getFor(u, 'b1')).id).toBe('b1');
    });
  });

  describe('transition', () => {
    it('provider confirms a requested booking and notifies the owner', async () => {
      bookings.findOne.mockResolvedValue(stored());
      providersSvc.remaining.mockResolvedValue([{ date: day(1), available: 1 }, { date: day(2), available: 1 }]);
      expect((await svc.transition(providerUser, 'b1', 'confirm')).status).toBe('confirmed');
      expect(notifications.notify).toHaveBeenCalledWith('o1', 'booking.confirmed', expect.any(String), expect.any(String), expect.anything());
    });
    it('owner cannot confirm', async () => {
      bookings.findOne.mockResolvedValue(stored());
      await expect(svc.transition(owner, 'b1', 'confirm')).rejects.toThrow(ForbiddenException);
    });
    it('rejects invalid state changes', async () => {
      bookings.findOne.mockResolvedValue(stored({ status: 'completed' }));
      await expect(svc.transition(providerUser, 'b1', 'check-in')).rejects.toThrow(ConflictException);
    });
    it('confirm fails when capacity is gone', async () => {
      bookings.findOne.mockResolvedValue(stored());
      providersSvc.remaining.mockResolvedValue([{ date: day(1), available: 0 }, { date: day(2), available: 1 }]);
      await expect(svc.transition(providerUser, 'b1', 'confirm')).rejects.toThrow(ConflictException);
    });
    it('either party can cancel; the other is notified', async () => {
      bookings.findOne.mockResolvedValue(stored());
      await svc.transition(owner, 'b1', 'cancel');
      expect(notifications.notify).toHaveBeenCalledWith('pu1', 'booking.cancelled', expect.any(String), expect.any(String), expect.anything());
    });
    it('isAction recognises known actions only', () => {
      expect(isAction('check-in')).toBe(true);
      expect(isAction('explode')).toBe(false);
    });
  });

  describe('setPaid', () => {
    it('only the provider can record payment', async () => {
      bookings.findOne.mockResolvedValue(stored());
      await expect(svc.setPaid(owner, 'b1', true)).rejects.toThrow(ForbiddenException);
    });
    it('records paid with a timestamp', async () => {
      bookings.findOne.mockResolvedValue(stored());
      const res = await svc.setPaid(providerUser, 'b1', true);
      expect(res.paid).toBe(true);
      expect(res.paidAt).toBeInstanceOf(Date);
    });
    it('clears the timestamp when unpaid', async () => {
      bookings.findOne.mockResolvedValue(stored());
      expect((await svc.setPaid(providerUser, 'b1', false)).paidAt).toBeNull();
    });
  });

  describe('sharedPet', () => {
    it('is hidden from the provider until confirmed', async () => {
      bookings.findOne.mockResolvedValue(stored());
      await expect(svc.sharedPet(providerUser, 'b1')).rejects.toThrow(ForbiddenException);
    });
    it('is shown after confirmation', async () => {
      bookings.findOne.mockResolvedValue(stored({ status: 'confirmed' }));
      expect((await svc.sharedPet(providerUser, 'b1')).name).toBe('Bruno');
    });
  });

  describe('incidents', () => {
    it('saves the report and notifies the other party', async () => {
      bookings.findOne.mockResolvedValue(stored());
      incidents.save.mockResolvedValue({ id: 'i1' });
      await svc.reportIncident(providerUser, 'b1', { severity: 'High', summary: 'Fall' });
      expect(notifications.notify).toHaveBeenCalledWith('o1', 'incident.reported', expect.any(String), 'Fall', expect.objectContaining({ urgent: true }));
    });
    it('lists incidents of a booking', async () => {
      bookings.findOne.mockResolvedValue(stored());
      incidents.find.mockResolvedValue([{ id: 'i1' }]);
      expect(await svc.listIncidents(owner, 'b1')).toHaveLength(1);
    });
  });
});

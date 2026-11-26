import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { mockRepo, user } from '../testing';
import { CreateTrainingDto, TrainingService, isTrainingAction } from './training.service';

const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

describe('TrainingService', () => {
  const bookings = mockRepo(); const trainers = mockRepo(); const pets = mockRepo();
  const notifications = { notify: vi.fn() };
  const svc = new TrainingService(bookings as any, trainers as any, pets as any, notifications as any);

  const owner = user({ id: 'o1', name: 'Olive' });
  const trainerUser = user({ id: 'tu1', role: 'trainer' });
  const trainer = { id: 't1', userId: 'tu1', name: 'Pawfect', specialties: ['Obedience'], modes: ['At centre'], species: ['Dogs'], pricePerSession: 2500 };
  const dto: CreateTrainingDto = { trainerId: 't1', petId: 'pet1', programme: 'obedience', mode: 'At Centre', startDate: day(2), sessions: 4 };
  const stored = (over: Record<string, unknown> = {}) => ({ id: 'tb1', ownerId: 'o1', trainerId: 't1', status: 'requested', programme: 'Obedience', trainer, owner, pet: { name: 'Bruno' }, ...over });

  beforeEach(() => {
    vi.clearAllMocks();
    trainers.findOne.mockResolvedValue(trainer);
    pets.findOne.mockResolvedValue({ id: 'pet1', name: 'Bruno', species: 'Dog' });
  });

  describe('create', () => {
    it('rejects past start dates', async () => { await expect(svc.create(owner, { ...dto, startDate: day(-1) })).rejects.toThrow('past'); });
    it('rejects unknown trainers', async () => { trainers.findOne.mockResolvedValue(null); await expect(svc.create(owner, dto)).rejects.toThrow(NotFoundException); });
    it('rejects a programme the trainer does not offer', async () => { await expect(svc.create(owner, { ...dto, programme: 'Agility' })).rejects.toThrow('Programme not offered'); });
    it('rejects a session type the trainer does not offer', async () => { await expect(svc.create(owner, { ...dto, mode: 'Online' })).rejects.toThrow('Session type'); });
    it('rejects a pet that is not the owner’s', async () => { pets.findOne.mockResolvedValue(null); await expect(svc.create(owner, dto)).rejects.toThrow(NotFoundException); });
    it('rejects a species the trainer does not train', async () => {
      pets.findOne.mockResolvedValue({ id: 'pet1', name: 'Luna', species: 'Cat' });
      await expect(svc.create(owner, dto)).rejects.toThrow(BadRequestException);
    });
    it('saves with a server-side total and notifies the trainer', async () => {
      const b = await svc.create(owner, dto);
      expect(b).toMatchObject({ ownerId: 'o1', trainerId: 't1', sessions: 4, total: 10000 });
      expect(notifications.notify).toHaveBeenCalledWith('tu1', 'training.requested', expect.any(String), expect.any(String), expect.anything());
    });
  });

  describe('list', () => {
    beforeEach(() => bookings.find.mockResolvedValue([]));
    it('scopes owners to their requests', async () => {
      await svc.list(owner);
      expect(bookings.find.mock.calls[0][0].where).toEqual({ ownerId: 'o1' });
    });
    it('scopes trainers to their profile and status', async () => {
      trainers.findOneByOrFail.mockResolvedValue({ id: 't1' });
      await svc.list(trainerUser, 'confirmed');
      expect(bookings.find.mock.calls[0][0].where).toEqual({ trainerId: 't1', status: 'confirmed' });
    });
    it('shows admins everything', async () => {
      await svc.list(user({ role: 'admin' }));
      expect(bookings.find.mock.calls[0][0].where).toEqual({});
    });
  });

  describe('getFor', () => {
    it('hides missing bookings', async () => { bookings.findOne.mockResolvedValue(null); await expect(svc.getFor(owner, 'x')).rejects.toThrow(NotFoundException); });
    it('hides bookings from outsiders', async () => { bookings.findOne.mockResolvedValue(stored()); await expect(svc.getFor(user({ id: 'z' }), 'tb1')).rejects.toThrow(NotFoundException); });
    it('allows owner, trainer and admin', async () => {
      bookings.findOne.mockResolvedValue(stored());
      for (const u of [owner, trainerUser, user({ id: 'a', role: 'admin' })]) expect((await svc.getFor(u, 'tb1')).id).toBe('tb1');
    });
  });

  describe('transition', () => {
    it('trainer confirms and the owner is notified', async () => {
      bookings.findOne.mockResolvedValue(stored());
      expect((await svc.transition(trainerUser, 'tb1', 'confirm')).status).toBe('confirmed');
      expect(notifications.notify).toHaveBeenCalledWith('o1', 'training.confirmed', expect.any(String), expect.any(String), expect.anything());
    });
    it('trainer declines', async () => {
      bookings.findOne.mockResolvedValue(stored());
      expect((await svc.transition(trainerUser, 'tb1', 'decline')).status).toBe('declined');
    });
    it('owner cannot confirm', async () => {
      bookings.findOne.mockResolvedValue(stored());
      await expect(svc.transition(owner, 'tb1', 'confirm')).rejects.toThrow(ForbiddenException);
    });
    it('only confirmed requests can be completed', async () => {
      bookings.findOne.mockResolvedValue(stored());
      await expect(svc.transition(trainerUser, 'tb1', 'complete')).rejects.toThrow(ConflictException);
      bookings.findOne.mockResolvedValue(stored({ status: 'confirmed' }));
      expect((await svc.transition(trainerUser, 'tb1', 'complete')).status).toBe('completed');
    });
    it('owner can cancel and the trainer is notified', async () => {
      bookings.findOne.mockResolvedValue(stored({ status: 'confirmed' }));
      await svc.transition(owner, 'tb1', 'cancel');
      expect(notifications.notify).toHaveBeenCalledWith('tu1', 'training.cancelled', expect.any(String), expect.any(String), expect.anything());
    });
    it('cannot cancel a completed request', async () => {
      bookings.findOne.mockResolvedValue(stored({ status: 'completed' }));
      await expect(svc.transition(owner, 'tb1', 'cancel')).rejects.toThrow(ConflictException);
    });
    it('isTrainingAction recognises known actions only', () => {
      expect(isTrainingAction('complete')).toBe(true);
      expect(isTrainingAction('check-in')).toBe(false);
    });
  });

  describe('setPaid', () => {
    it('only the trainer records payment', async () => {
      bookings.findOne.mockResolvedValue(stored());
      await expect(svc.setPaid(owner, 'tb1', true)).rejects.toThrow(ForbiddenException);
    });
    it('sets and clears the paid timestamp', async () => {
      bookings.findOne.mockResolvedValue(stored());
      expect((await svc.setPaid(trainerUser, 'tb1', true)).paidAt).toBeInstanceOf(Date);
      expect((await svc.setPaid(trainerUser, 'tb1', false)).paidAt).toBeNull();
    });
  });
});

import { ConflictException, NotFoundException } from '@nestjs/common';
import { mockRepo } from '../testing';
import { AdminBootstrap, AdminService } from './admin.module';

describe('AdminService', () => {
  const providers = mockRepo(); const trainers = mockRepo(); const places = mockRepo(); const users = mockRepo(); const incidents = mockRepo();
  const notifications = { notify: vi.fn() };
  const svc = new AdminService(providers as any, trainers as any, places as any, users as any, incidents as any, notifications as any);
  beforeEach(() => vi.clearAllMocks());

  it('lists providers, optionally by status', async () => {
    providers.find.mockResolvedValue([]);
    await svc.listProviders('pending');
    expect(providers.find.mock.calls[0][0].where).toEqual({ status: 'pending' });
    await svc.listProviders();
    expect(providers.find.mock.calls[1][0].where).toEqual({});
  });

  describe('reviewProvider', () => {
    it('404s for unknown provider', async () => {
      providers.findOne.mockResolvedValue(null);
      await expect(svc.reviewProvider('p1', 'approved')).rejects.toThrow(NotFoundException);
    });
    it('approves and notifies', async () => {
      providers.findOne.mockResolvedValue({ id: 'p1', userId: 'u1', status: 'pending' });
      expect((await svc.reviewProvider('p1', 'approved')).status).toBe('approved');
      expect(notifications.notify).toHaveBeenCalledWith('u1', 'provider.approved', expect.any(String), expect.any(String));
    });
    it('rejects and notifies', async () => {
      providers.findOne.mockResolvedValue({ id: 'p1', userId: 'u1' });
      expect((await svc.reviewProvider('p1', 'rejected')).status).toBe('rejected');
      expect(notifications.notify.mock.calls[0][1]).toBe('provider.rejected');
    });
  });

  describe('trainers', () => {
    it('lists trainers, optionally by status', async () => {
      trainers.find.mockResolvedValue([]);
      await svc.listTrainers('pending');
      expect(trainers.find.mock.calls[0][0].where).toEqual({ status: 'pending' });
      await svc.listTrainers();
      expect(trainers.find.mock.calls[1][0].where).toEqual({});
    });
    it('404s for an unknown trainer', async () => {
      trainers.findOne.mockResolvedValue(null);
      await expect(svc.reviewTrainer('t1', 'approved')).rejects.toThrow(NotFoundException);
    });
    it('approves and notifies the trainer', async () => {
      trainers.findOne.mockResolvedValue({ id: 't1', userId: 'u1', status: 'pending' });
      expect((await svc.reviewTrainer('t1', 'approved')).status).toBe('approved');
      expect(notifications.notify).toHaveBeenCalledWith('u1', 'trainer.approved', expect.any(String), expect.any(String));
    });
    it('rejects and notifies the trainer', async () => {
      trainers.findOne.mockResolvedValue({ id: 't1', userId: 'u1' });
      expect((await svc.reviewTrainer('t1', 'rejected')).status).toBe('rejected');
      expect(notifications.notify.mock.calls[0][1]).toBe('trainer.rejected');
    });
  });

  describe('places', () => {
    it('lists places, optionally by status', async () => {
      places.find.mockResolvedValue([]);
      await svc.listPlaces('pending');
      expect(places.find.mock.calls[0][0].where).toEqual({ status: 'pending' });
      await svc.listPlaces();
      expect(places.find.mock.calls[1][0].where).toEqual({});
    });
    it('404s for an unknown place', async () => {
      places.findOne.mockResolvedValue(null);
      await expect(svc.reviewPlace('x', 'approved')).rejects.toThrow(NotFoundException);
    });
    it('approves and notifies the owner', async () => {
      places.findOne.mockResolvedValue({ id: 'pl1', userId: 'u1', status: 'pending' });
      expect((await svc.reviewPlace('pl1', 'approved')).status).toBe('approved');
      expect(notifications.notify).toHaveBeenCalledWith('u1', 'place.approved', expect.any(String), expect.any(String));
    });
    it('rejects without notifying admin-managed places', async () => {
      places.findOne.mockResolvedValue({ id: 'pl1', userId: null });
      expect((await svc.reviewPlace('pl1', 'rejected')).status).toBe('rejected');
      expect(notifications.notify).not.toHaveBeenCalled();
    });
    it('creates an approved listing with no owner', async () => {
      const p = await svc.createPlace({ name: 'City Vet', kind: 'clinic' } as any);
      expect(p).toMatchObject({ name: 'City Vet', kind: 'clinic', userId: null, status: 'approved' });
    });
  });

  describe('setListingActive', () => {
    it('404s for an unknown listing', async () => {
      providers.findOne.mockResolvedValue(null);
      await expect(svc.setListingActive('provider', 'x', false)).rejects.toThrow(NotFoundException);
    });
    it.each([['provider'], ['trainer'], ['place']] as const)('deactivates an approved %s and notifies the owner', async (kind) => {
      const repo = { provider: providers, trainer: trainers, place: places }[kind];
      repo.findOne.mockResolvedValue({ id: 'x', userId: 'u1', status: 'approved' });
      expect((await svc.setListingActive(kind, 'x', false)).status).toBe('inactive');
      expect(notifications.notify).toHaveBeenCalledWith('u1', `${kind}.inactive`, expect.any(String), expect.any(String));
    });
    it('reactivates an inactive listing', async () => {
      providers.findOne.mockResolvedValue({ id: 'x', userId: 'u1', status: 'inactive' });
      expect((await svc.setListingActive('provider', 'x', true)).status).toBe('approved');
    });
    it('only deactivates approved listings and only reactivates inactive ones', async () => {
      providers.findOne.mockResolvedValue({ id: 'x', status: 'pending' });
      await expect(svc.setListingActive('provider', 'x', false)).rejects.toThrow(ConflictException);
      providers.findOne.mockResolvedValue({ id: 'x', status: 'approved' });
      await expect(svc.setListingActive('provider', 'x', true)).rejects.toThrow(ConflictException);
    });
    it('skips notification for admin-managed listings', async () => {
      places.findOne.mockResolvedValue({ id: 'x', userId: null, status: 'approved' });
      await svc.setListingActive('place', 'x', false);
      expect(notifications.notify).not.toHaveBeenCalled();
    });
  });

  describe('setUserStatus', () => {
    it('404s for unknown user', async () => {
      users.findOne.mockResolvedValue(null);
      await expect(svc.setUserStatus('u1', 'suspended')).rejects.toThrow(NotFoundException);
    });
    it('refuses to suspend admins or touch deleted accounts', async () => {
      users.findOne.mockResolvedValue({ role: 'admin', status: 'active' });
      await expect(svc.setUserStatus('u1', 'suspended')).rejects.toThrow(ConflictException);
      users.findOne.mockResolvedValue({ role: 'owner', status: 'deleted' });
      await expect(svc.setUserStatus('u1', 'active')).rejects.toThrow(ConflictException);
    });
    it('suspends and reactivates', async () => {
      users.findOne.mockResolvedValue({ role: 'owner', status: 'active' });
      expect((await svc.setUserStatus('u1', 'suspended')).status).toBe('suspended');
      expect((await svc.setUserStatus('u1', 'active')).status).toBe('active');
    });
  });

  it('lists users', async () => {
    users.find.mockResolvedValue([{ id: 'u1' }]);
    expect(await svc.listUsers()).toHaveLength(1);
  });

  it('lists incidents by status', async () => {
    incidents.find.mockResolvedValue([]);
    await svc.listIncidents('open');
    expect(incidents.find.mock.calls[0][0].where).toEqual({ status: 'open' });
  });

  describe('resolveIncident', () => {
    it('404s when missing', async () => {
      incidents.findOne.mockResolvedValue(null);
      await expect(svc.resolveIncident('i1')).rejects.toThrow(NotFoundException);
    });
    it('marks resolved', async () => {
      incidents.findOne.mockResolvedValue({ id: 'i1', status: 'open' });
      expect((await svc.resolveIncident('i1')).status).toBe('resolved');
    });
  });
});

describe('AdminBootstrap', () => {
  const users = mockRepo();
  const env: Record<string, string | undefined> = {};
  const config = { get: vi.fn((k: string) => env[k]) };
  const boot = new AdminBootstrap(users as any, config as any);
  beforeEach(() => { vi.clearAllMocks(); for (const k of Object.keys(env)) delete env[k]; vi.spyOn((boot as any).log, 'warn').mockImplementation(() => undefined); vi.spyOn((boot as any).log, 'log').mockImplementation(() => undefined); });

  it('does nothing without credentials in env', async () => {
    await boot.onApplicationBootstrap();
    expect(users.save).not.toHaveBeenCalled();
  });
  it('skips when the admin already exists', async () => {
    Object.assign(env, { ADMIN_EMAIL: 'a@x.com', ADMIN_PASSWORD: 'pw' });
    users.exists.mockResolvedValue(true);
    await boot.onApplicationBootstrap();
    expect(users.save).not.toHaveBeenCalled();
  });
  it('creates a hashed admin account from env', async () => {
    Object.assign(env, { ADMIN_EMAIL: 'A@X.com', ADMIN_PASSWORD: 'pw' });
    users.exists.mockResolvedValue(false);
    await boot.onApplicationBootstrap();
    const saved = users.save.mock.calls[0][0] as any;
    expect(saved).toMatchObject({ email: 'a@x.com', role: 'admin' });
    expect(saved.passwordHash).not.toBe('pw');
  });
});

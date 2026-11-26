import { BadRequestException, ConflictException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { mockRepo, user } from '../testing';
import { AuthService, RegisterDto } from './auth.service';

describe('AuthService', () => {
  const users = mockRepo();
  const jwt = { signAsync: vi.fn(async (..._a: unknown[]) => 'tok') };
  const config = { get: vi.fn((): string | undefined => undefined) };
  const manager = { create: vi.fn((_: unknown, x: unknown) => x), save: vi.fn(async (_: unknown, x: any) => ({ id: 'u9', ...x })) };
  const ds = { transaction: vi.fn(async (fn: any) => fn(manager)) };
  const svc = new AuthService(jwt as any, ds as any, users as any, config as any);
  const dto: RegisterDto = { email: 'A@X.com', password: 'password1', name: 'Ann', role: 'owner', acceptTos: true };

  beforeEach(() => vi.clearAllMocks());

  it('rejects registration without ToS', async () => {
    await expect(svc.register({ ...dto, acceptTos: false })).rejects.toThrow(BadRequestException);
  });
  it('rejects duplicate email', async () => {
    users.exists.mockResolvedValue(true);
    await expect(svc.register(dto)).rejects.toThrow(ConflictException);
  });
  it('registers an owner with lowercased email and hashed password', async () => {
    users.exists.mockResolvedValue(false);
    const res = await svc.register(dto);
    const saved = manager.save.mock.calls[0][1];
    expect(saved.email).toBe('a@x.com');
    expect(saved.passwordHash).not.toBe('password1');
    expect(manager.save).toHaveBeenCalledTimes(1); // no provider row
    expect(res).toMatchObject({ accessToken: 'tok', user: { email: 'a@x.com', role: 'owner' } });
  });
  it('creates a pending provider listing for provider accounts', async () => {
    users.exists.mockResolvedValue(false);
    await svc.register({ ...dto, role: 'provider', businessName: 'Paws Inn', providerType: 'Daycare', city: 'Galle' });
    expect(manager.save).toHaveBeenCalledTimes(2);
    expect(manager.save.mock.calls[1][1]).toMatchObject({ userId: 'u9', name: 'Paws Inn', type: 'Daycare', city: 'Galle' });
  });
  it('creates a pending trainer profile for individual and company trainers', async () => {
    users.exists.mockResolvedValue(false);
    await svc.register({ ...dto, role: 'trainer', businessName: 'Pawfect Training', trainerKind: 'company', city: 'Colombo' });
    expect(manager.save).toHaveBeenCalledTimes(2);
    expect(manager.save.mock.calls[1][1]).toMatchObject({ userId: 'u9', name: 'Pawfect Training', kind: 'company', city: 'Colombo' });
  });
  it('trainer profile defaults to an individual named after the user', async () => {
    users.exists.mockResolvedValue(false);
    await svc.register({ ...dto, role: 'trainer' });
    expect(manager.save.mock.calls[1][1]).toMatchObject({ name: 'Ann', kind: 'individual' });
  });
  it('creates a pending clinic or shop listing for business accounts', async () => {
    users.exists.mockResolvedValue(false);
    await svc.register({ ...dto, role: 'business', businessName: 'City Vet', placeKind: 'clinic', city: 'Colombo' });
    expect(manager.save).toHaveBeenCalledTimes(2);
    expect(manager.save.mock.calls[1][1]).toMatchObject({ userId: 'u9', name: 'City Vet', kind: 'clinic', city: 'Colombo', emoji: '🏥' });
  });
  it('shop accounts get the shop icon and default to the user name', async () => {
    users.exists.mockResolvedValue(false);
    await svc.register({ ...dto, role: 'business', placeKind: 'shop' });
    expect(manager.save.mock.calls[1][1]).toMatchObject({ name: 'Ann', kind: 'shop', emoji: '🛍️' });
  });
  it('login fails for unknown user', async () => {
    users.findOne.mockResolvedValue(null);
    await expect(svc.login({ email: 'a@x.com', password: 'x' })).rejects.toThrow(UnauthorizedException);
  });
  it('login fails for wrong password', async () => {
    users.findOne.mockResolvedValue({ id: 'u1', passwordHash: await bcrypt.hash('right', 4) });
    await expect(svc.login({ email: 'a@x.com', password: 'wrong' })).rejects.toThrow(UnauthorizedException);
  });
  it('login fails for suspended account', async () => {
    users.findOne.mockResolvedValue({ id: 'u1', passwordHash: await bcrypt.hash('pw', 4) });
    users.findOneOrFail.mockResolvedValue(user({ status: 'suspended' }));
    await expect(svc.login({ email: 'a@x.com', password: 'pw' })).rejects.toThrow('not active');
  });
  it('login returns a token on success', async () => {
    users.findOne.mockResolvedValue({ id: 'u1', passwordHash: await bcrypt.hash('pw', 4) });
    users.findOneOrFail.mockResolvedValue(user());
    expect((await svc.login({ email: 'a@x.com', password: 'pw' })).accessToken).toBe('tok');
  });

  describe('guest', () => {
    it('fails when the demo account is missing', async () => {
      users.findOne.mockResolvedValue(null);
      await expect(svc.guest()).rejects.toThrow(ServiceUnavailableException);
    });
    it('issues a short-lived guest token for the demo account', async () => {
      users.findOne.mockResolvedValue(user({ id: 'g1', email: 'guest@pawslk.test' }));
      const res = await svc.guest();
      expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 'g1', role: 'owner', guest: true }, { expiresIn: '2h' });
      expect(res.user.role).toBe('guest');
    });
    it('uses GUEST_EMAIL when configured', async () => {
      config.get.mockReturnValue('demo@x.com');
      users.findOne.mockResolvedValue(user());
      await svc.guest();
      expect(users.findOne.mock.calls[0][0].where.email).toBe('demo@x.com');
    });
  });
});

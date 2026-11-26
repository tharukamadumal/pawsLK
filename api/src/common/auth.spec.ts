import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { mockRepo, user } from '../testing';
import { AuthGuard, Role } from './auth';

describe('AuthGuard', () => {
  const users = mockRepo();
  const jwt = { verifyAsync: vi.fn() };
  const meta: Record<string, unknown> = {};
  const reflector = { getAllAndOverride: vi.fn((k: string) => meta[k]) };
  const guard = new AuthGuard(reflector as any, jwt as any, users as any);
  const ctx = (headers: Record<string, string> = {}) => {
    const req: any = { headers };
    return { req, ctx: { getHandler: () => 0, getClass: () => 0, switchToHttp: () => ({ getRequest: () => req }) } as any };
  };

  beforeEach(() => { vi.clearAllMocks(); delete meta.isPublic; delete meta.roles; });

  it('lets public routes through anonymously', async () => {
    meta.isPublic = true;
    expect(await guard.canActivate(ctx().ctx)).toBe(true);
  });
  it('rejects protected routes without a token', async () => {
    await expect(guard.canActivate(ctx().ctx)).rejects.toThrow(UnauthorizedException);
  });
  it('rejects an invalid token', async () => {
    jwt.verifyAsync.mockRejectedValue(new Error('bad'));
    await expect(guard.canActivate(ctx({ authorization: 'Bearer x' }).ctx)).rejects.toThrow(UnauthorizedException);
  });
  it('rejects suspended users', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: 'u1' });
    users.findOne.mockResolvedValue(user({ status: 'suspended' }));
    await expect(guard.canActivate(ctx({ authorization: 'Bearer x' }).ctx)).rejects.toThrow(UnauthorizedException);
  });
  it('attaches the user for a valid token', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: 'u1' });
    users.findOne.mockResolvedValue(user());
    const c = ctx({ authorization: 'Bearer x' });
    expect(await guard.canActivate(c.ctx)).toBe(true);
    expect(c.req.user.id).toBe('u1');
  });
  it('enforces roles', async () => {
    meta.roles = [Role.ADMIN];
    jwt.verifyAsync.mockResolvedValue({ sub: 'u1' });
    users.findOne.mockResolvedValue(user({ role: 'owner' }));
    await expect(guard.canActivate(ctx({ authorization: 'Bearer x' }).ctx)).rejects.toThrow(ForbiddenException);
    users.findOne.mockResolvedValue(user({ role: 'admin' }));
    expect(await guard.canActivate(ctx({ authorization: 'Bearer x' }).ctx)).toBe(true);
  });

  describe('guest sessions', () => {
    const guestCtx = (method: string) => {
      const c = ctx({ authorization: 'Bearer x' });
      c.req.method = method;
      return c;
    };
    beforeEach(() => { jwt.verifyAsync.mockResolvedValue({ sub: 'u1', guest: true }); users.findOne.mockResolvedValue(user()); });

    it('allows reads and flags the request as guest', async () => {
      const c = guestCtx('GET');
      expect(await guard.canActivate(c.ctx)).toBe(true);
      expect(c.req.guest).toBe(true);
    });
    it('blocks every write method', async () => {
      for (const m of ['POST', 'PATCH', 'PUT', 'DELETE']) {
        await expect(guard.canActivate(guestCtx(m).ctx)).rejects.toThrow('read-only');
      }
    });
    it('does not flag normal sessions as guest', async () => {
      jwt.verifyAsync.mockResolvedValue({ sub: 'u1' });
      const c = guestCtx('POST');
      expect(await guard.canActivate(c.ctx)).toBe(true);
      expect(c.req.guest).toBe(false);
    });
  });
});

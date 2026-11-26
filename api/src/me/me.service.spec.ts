import { user } from '../testing';
import { MeService } from './me.module';

describe('MeService', () => {
  const m = { findOne: vi.fn(), find: vi.fn(), update: vi.fn(), delete: vi.fn(), query: vi.fn() };
  const ds = { manager: m, transaction: vi.fn(async (fn: any) => fn(m)) };
  const svc = new MeService(ds as any);
  beforeEach(() => { vi.clearAllMocks(); m.find.mockResolvedValue([]); });

  it('exports the owner’s own data', async () => {
    m.findOne.mockResolvedValue(null);
    const out = await svc.export(user());
    expect(out).toMatchObject({ user: { id: 'u1' }, provider: null, pets: [], bookings: [], messages: [], notifications: [] });
  });
  it('includes provider bookings for provider accounts', async () => {
    m.findOne.mockResolvedValue({ id: 'p1' });
    await svc.export(user({ role: 'provider' }));
    const bookingWhere = m.find.mock.calls.find((c) => c[1].where && Array.isArray(c[1].where))![1].where;
    expect(bookingWhere).toEqual([{ ownerId: 'u1' }, { providerId: 'p1' }]);
  });
  it('anonymises the account and clears personal data', async () => {
    await svc.deleteAccount(user());
    expect(m.update.mock.calls[0][2]).toMatchObject({ name: 'Deleted user', phone: null, status: 'deleted' });
    expect(m.update.mock.calls[0][2].email).toContain('deleted-u1');
    expect(m.query).toHaveBeenCalledWith(expect.stringContaining('DELETE FROM pets'), ['u1']);
    expect(m.delete).toHaveBeenCalled();
  });
  it('includes trainer data and training bookings for trainer accounts', async () => {
    m.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 't1' });
    const out = await svc.export(user({ role: 'trainer' }));
    expect(out.trainer).toEqual({ id: 't1' });
    const trainingWhere = m.find.mock.calls.filter((c) => Array.isArray(c[1].where)).map((c) => c[1].where);
    expect(trainingWhere).toContainEqual([{ ownerId: 'u1' }, { trainerId: 't1' }]);
  });
  it('includes the clinic or shop listing for business accounts', async () => {
    m.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'pl1' });
    expect((await svc.export(user({ role: 'business' }))).place).toEqual({ id: 'pl1' });
  });
  it('deactivates owned listings when the account is deleted', async () => {
    await svc.deleteAccount(user({ role: 'business' }));
    const targets = m.update.mock.calls.map((c) => c[1]);
    expect(targets).toContainEqual({ userId: 'u1' });
    expect(m.update.mock.calls.filter((c) => c[2]?.status === 'rejected')).toHaveLength(3); // provider, trainer, place
  });
});

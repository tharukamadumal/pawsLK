import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { mockQb, mockRepo, user } from '../testing';
import { CareService } from './care.service';

describe('CareService', () => {
  const logs = mockRepo(); const tasks = mockRepo(); const bookings = mockRepo();
  const bookingsSvc = { getFor: vi.fn() };
  const notifications = { notify: vi.fn() };
  const config = { get: vi.fn(() => undefined) };
  const svc = new CareService(logs as any, tasks as any, bookings as any, bookingsSvc as any, notifications as any, config as any);

  const prov = user({ id: 'pu1', role: 'provider' });
  const owner = user({ id: 'o1' });
  const booking = (over: Record<string, unknown> = {}) => ({ id: 'b1', ownerId: 'o1', status: 'checked_in', provider: { userId: 'pu1' }, pet: { name: 'Bruno' }, ...over });

  beforeEach(() => {
    vi.clearAllMocks();
    bookingsSvc.getFor.mockResolvedValue(booking());
    logs.save.mockImplementation(async (x: any) => ({ id: 'l1', ...x }));
    tasks.createQueryBuilder.mockReturnValue(mockQb(null));
  });

  describe('addLog', () => {
    it('only the provider can log', async () => {
      await expect(svc.addLog(owner, 'b1', { type: 'Walk' })).rejects.toThrow(ForbiddenException);
    });
    it('requires the pet to be checked in', async () => {
      bookingsSvc.getFor.mockResolvedValue(booking({ status: 'confirmed' }));
      await expect(svc.addLog(prov, 'b1', { type: 'Walk' })).rejects.toThrow(ConflictException);
    });
    it('returns the existing log for a duplicate clientId', async () => {
      logs.findOne.mockResolvedValue({ id: 'old' });
      const res = await svc.addLog(prov, 'b1', { type: 'Walk', clientId: 'c1' });
      expect(res).toEqual({ log: { id: 'old' }, duplicate: true });
      expect(logs.save).not.toHaveBeenCalled();
    });
    it('rejects future timestamps', async () => {
      logs.findOne.mockResolvedValue(null);
      const future = new Date(Date.now() + 3600_000).toISOString();
      await expect(svc.addLog(prov, 'b1', { type: 'Walk', occurredAt: future })).rejects.toThrow(BadRequestException);
    });
    it('saves the log and notifies the owner', async () => {
      logs.findOne.mockResolvedValue(null);
      const { log, duplicate } = await svc.addLog(prov, 'b1', { type: 'Feeding', text: 'Ate all' });
      expect(duplicate).toBe(false);
      expect(log).toMatchObject({ bookingId: 'b1', type: 'Feeding', loggedById: 'pu1' });
      expect(notifications.notify).toHaveBeenCalledWith('o1', 'care.logged', 'Bruno: Feeding', 'Ate all', expect.anything());
    });
    it('skips notification when asked (batch sync)', async () => {
      await svc.addLog(prov, 'b1', { type: 'Walk' }, false);
      expect(notifications.notify).not.toHaveBeenCalled();
    });
    it('completes the matching due task', async () => {
      tasks.createQueryBuilder.mockReturnValue(mockQb({ id: 't1' }));
      await svc.addLog(prov, 'b1', { type: 'Medication' });
      expect(tasks.update).toHaveBeenCalledWith('t1', { completedLogId: 'l1' });
    });
  });

  describe('syncLogs', () => {
    it('reports per-entry results and sends one summary notification', async () => {
      logs.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'old' });
      const res = await svc.syncLogs(prov, 'b1', { logs: [{ type: 'Walk', clientId: 'a' }, { type: 'Walk', clientId: 'b' }] });
      expect(res.results.map((r) => [r.ok, r.duplicate])).toEqual([[true, false], [true, true]]);
      expect(notifications.notify).toHaveBeenCalledTimes(1);
    });
    it('captures failures without aborting the batch', async () => {
      bookingsSvc.getFor.mockResolvedValue(booking({ status: 'completed' }));
      const res = await svc.syncLogs(prov, 'b1', { logs: [{ type: 'Walk', clientId: 'a' }] });
      expect(res.results[0]).toMatchObject({ ok: false });
      expect(notifications.notify).not.toHaveBeenCalled();
    });
  });

  describe('listLogs', () => {
    it('filters by date in the app timezone when given', async () => {
      const qb = mockQb([{ id: 'l1' }]);
      logs.createQueryBuilder.mockReturnValue(qb);
      await svc.listLogs(owner, 'b1', '2026-12-01');
      expect(qb.andWhere).toHaveBeenCalledWith(expect.stringContaining('AT TIME ZONE'), { tz: 'Asia/Colombo', date: '2026-12-01' });
    });
    it('returns all logs without a date', async () => {
      const qb = mockQb([]);
      logs.createQueryBuilder.mockReturnValue(qb);
      await svc.listLogs(owner, 'b1');
      expect(qb.andWhere).not.toHaveBeenCalled();
    });
  });

  describe('tasks', () => {
    it('only the provider can create tasks', async () => {
      await expect(svc.createTask(owner, 'b1', { type: 'Feeding', title: 'x', dueAt: new Date().toISOString() })).rejects.toThrow(ForbiddenException);
    });
    it('creates a task', async () => {
      await svc.createTask(prov, 'b1', { type: 'Feeding', title: 'Lunch', dueAt: '2026-12-01T10:00:00Z' });
      expect(tasks.save).toHaveBeenCalledWith(expect.objectContaining({ bookingId: 'b1', title: 'Lunch' }));
    });
    it('labels tasks done / missed / pending', async () => {
      const past = new Date(Date.now() - 3600_000); const soon = new Date(Date.now() + 3600_000);
      tasks.createQueryBuilder.mockReturnValue(mockQb([
        { id: '1', dueAt: past, completedLogId: 'l' }, { id: '2', dueAt: past, completedLogId: null }, { id: '3', dueAt: soon, completedLogId: null },
      ]));
      expect((await svc.listTasks(owner, 'b1')).map((t) => t.status)).toEqual(['done', 'missed', 'pending']);
    });
  });

  it('summary counts updates by type and lists missed tasks', async () => {
    logs.createQueryBuilder.mockReturnValue(mockQb([
      { type: 'Feeding', photoUrl: '/a.jpg' }, { type: 'Walk', photoUrl: null },
    ]));
    tasks.createQueryBuilder.mockReturnValue(mockQb([{ id: '2', dueAt: new Date(Date.now() - 3600_000), completedLogId: null }]));
    const s = await svc.summary(owner, 'b1', '2026-12-01');
    expect(s).toMatchObject({ date: '2026-12-01', totalUpdates: 2, counts: { Feeding: 1, Walk: 1, Sleep: 0 }, photos: ['/a.jpg'] });
    expect(s.tasks.missed).toHaveLength(1);
  });

  describe('alertMissedTasks', () => {
    const overdue = (over: Record<string, unknown> = {}) => ({
      id: 't1', title: 'Medication', bookingId: 'b1', booking: { status: 'checked_in', ownerId: 'o1', provider: { userId: 'pu1' }, pet: { name: 'Bruno' } }, ...over,
    });
    it('alerts provider and owner once', async () => {
      tasks.find.mockResolvedValue([overdue()]);
      tasks.update.mockResolvedValue({ affected: 1 });
      await svc.alertMissedTasks();
      expect(notifications.notify).toHaveBeenCalledTimes(2);
      expect(notifications.notify.mock.calls.map((c: any[]) => c[0])).toEqual(['pu1', 'o1']);
    });
    it('skips tasks another worker already claimed', async () => {
      tasks.find.mockResolvedValue([overdue()]);
      tasks.update.mockResolvedValue({ affected: 0 });
      await svc.alertMissedTasks();
      expect(notifications.notify).not.toHaveBeenCalled();
    });
    it('skips bookings that are no longer checked in', async () => {
      tasks.find.mockResolvedValue([overdue({ booking: { status: 'completed' } })]);
      tasks.update.mockResolvedValue({ affected: 1 });
      await svc.alertMissedTasks();
      expect(notifications.notify).not.toHaveBeenCalled();
    });
  });
});

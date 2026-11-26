import { NotFoundException } from '@nestjs/common';
import { mockQb, mockRepo } from '../testing';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  const notifs = mockRepo(); const prefs = mockRepo(); const subs = mockRepo(); const users = mockRepo();
  const svc = new NotificationsService(notifs as any, prefs as any, subs as any, users as any);

  beforeEach(() => {
    vi.clearAllMocks();
    notifs.save.mockImplementation(async (x: any) => ({ id: 'n1', ...x }));
    users.findOne.mockResolvedValue({ email: 'a@x.com' });
  });

  describe('notify', () => {
    it('stores the notification in-app', async () => {
      prefs.findOne.mockResolvedValue({ email: false, webPush: false, sms: false });
      const n = await svc.notify('u1', 'x', 'Title', 'Body', { data: { a: 1 } });
      expect(n).toMatchObject({ userId: 'u1', type: 'x', title: 'Title', data: { a: 1 } });
    });
    it('uses default preferences (email on) when none saved', async () => {
      prefs.findOne.mockResolvedValue(null);
      subs.count.mockResolvedValue(0);
      const spy = vi.spyOn((svc as any).log, 'log').mockImplementation(() => undefined);
      await svc.notify('u1', 'x', 'T');
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy.mock.calls[0][0]).toContain('[email]');
    });
    it('adds web push only when the user has a subscription', async () => {
      prefs.findOne.mockResolvedValue({ email: false, webPush: true, sms: false });
      const spy = vi.spyOn((svc as any).log, 'log').mockImplementation(() => undefined);
      subs.count.mockResolvedValue(0);
      await svc.notify('u1', 'x', 'T');
      expect(spy).not.toHaveBeenCalled();
      subs.count.mockResolvedValue(1);
      await svc.notify('u1', 'x', 'T');
      expect(spy.mock.calls[0][0]).toContain('[webPush]');
    });
    it('sends SMS only for urgent notifications', async () => {
      prefs.findOne.mockResolvedValue({ email: false, webPush: false, sms: true });
      const spy = vi.spyOn((svc as any).log, 'log').mockImplementation(() => undefined);
      await svc.notify('u1', 'x', 'T');
      expect(spy).not.toHaveBeenCalled();
      await svc.notify('u1', 'x', 'T', '', { urgent: true });
      expect(spy.mock.calls[0][0]).toContain('[sms]');
    });
  });

  it('list can filter unread', async () => {
    notifs.find.mockResolvedValue([]);
    await svc.list('u1', true);
    expect(notifs.find.mock.calls[0][0].where).toHaveProperty('readAt');
    await svc.list('u1');
    expect(notifs.find.mock.calls[1][0].where).toEqual({ userId: 'u1' });
  });

  describe('markRead', () => {
    it('404s for someone else’s notification', async () => {
      notifs.findOne.mockResolvedValue(null);
      await expect(svc.markRead('u1', 'n1')).rejects.toThrow(NotFoundException);
    });
    it('sets readAt once', async () => {
      const first = new Date('2026-01-01');
      notifs.findOne.mockResolvedValue({ id: 'n1', readAt: first });
      expect((await svc.markRead('u1', 'n1')).readAt).toBe(first);
      notifs.findOne.mockResolvedValue({ id: 'n2', readAt: null });
      expect((await svc.markRead('u1', 'n2')).readAt).toBeInstanceOf(Date);
    });
  });

  it('markAllRead updates unread rows for the user', async () => {
    const qb = mockQb();
    notifs.createQueryBuilder.mockReturnValue(qb);
    await svc.markAllRead('u1');
    expect(qb.where).toHaveBeenCalledWith(expect.stringContaining('IS NULL'), { userId: 'u1' });
    expect(qb.execute).toHaveBeenCalled();
  });

  describe('preferences', () => {
    it('returns defaults when unset', async () => {
      prefs.findOne.mockResolvedValue(null);
      expect(await svc.getPreferences('u1')).toEqual({ userId: 'u1', email: true, webPush: true, sms: false });
    });
    it('merges updates into existing prefs', async () => {
      prefs.findOne.mockResolvedValue({ userId: 'u1', email: true, webPush: true, sms: false });
      expect(await svc.setPreferences('u1', { sms: true })).toMatchObject({ email: true, sms: true });
    });
  });

  it('stores a push subscription, replacing one with the same endpoint', async () => {
    subs.findOne.mockResolvedValue({ id: 's1', endpoint: 'e' });
    await svc.addSubscription('u1', 'e', { p256dh: 'k', auth: 'a' });
    expect(subs.save).toHaveBeenCalledWith({ id: 's1', userId: 'u1', endpoint: 'e', keys: { p256dh: 'k', auth: 'a' } });
  });
  it('removes a subscription for the user', async () => {
    await svc.removeSubscription('u1', 'e');
    expect(subs.delete).toHaveBeenCalledWith({ userId: 'u1', endpoint: 'e' });
  });
});

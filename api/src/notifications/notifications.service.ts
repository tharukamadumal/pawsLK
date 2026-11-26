import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationPreference, PushSubscription, User } from '../entities';

type Channel = 'email' | 'webPush' | 'sms';
export type NotifyOpts = { data?: Record<string, unknown>; urgent?: boolean };

/**
 * Channel-agnostic notification layer. Every notification is stored in-app, then fanned out to the
 * channels the user enabled. Delivery adapters below only log for now; swap in SMTP / web-push / an
 * SMS gateway (and later FCM/APNs) without touching callers.
 */
@Injectable()
export class NotificationsService {
  private log = new Logger('Notifications');

  constructor(
    @InjectRepository(Notification) private notifications: Repository<Notification>,
    @InjectRepository(NotificationPreference) private prefs: Repository<NotificationPreference>,
    @InjectRepository(PushSubscription) private subs: Repository<PushSubscription>,
    @InjectRepository(User) private users: Repository<User>,
  ) {}

  async notify(userId: string, type: string, title: string, body = '', opts: NotifyOpts = {}) {
    const saved = await this.notifications.save(this.notifications.create({ userId, type, title, body, data: opts.data ?? {} }));
    const pref = await this.getPreferences(userId);
    const channels: Channel[] = [];
    if (pref.email) channels.push('email');
    if (pref.webPush && (await this.subs.count({ where: { userId } }))) channels.push('webPush');
    if (pref.sms && opts.urgent) channels.push('sms');
    await Promise.all(channels.map((c) => this.deliver(c, userId, saved)));
    return saved;
  }

  private async deliver(channel: Channel, userId: string, n: Notification) {
    // Adapter seam: replace each branch with a real transport.
    const user = await this.users.findOne({ where: { id: userId } });
    this.log.log(`[${channel}] → ${user?.email ?? userId}: ${n.title}`);
  }

  list(userId: string, unreadOnly = false) {
    return this.notifications.find({
      where: { userId, ...(unreadOnly ? { readAt: null as unknown as undefined } : {}) },
      order: { createdAt: 'DESC' }, take: 100,
    });
  }

  async markRead(userId: string, id: string) {
    const n = await this.notifications.findOne({ where: { id, userId } });
    if (!n) throw new NotFoundException();
    n.readAt ??= new Date();
    return this.notifications.save(n);
  }

  async markAllRead(userId: string) {
    await this.notifications.createQueryBuilder().update().set({ readAt: new Date() }).where('"userId" = :userId AND "readAt" IS NULL', { userId }).execute();
  }

  async getPreferences(userId: string) {
    return (await this.prefs.findOne({ where: { userId } })) ?? this.prefs.create({ userId, email: true, webPush: true, sms: false });
  }

  async setPreferences(userId: string, p: Partial<Pick<NotificationPreference, 'email' | 'webPush' | 'sms'>>) {
    return this.prefs.save({ ...(await this.getPreferences(userId)), ...p, userId });
  }

  async addSubscription(userId: string, endpoint: string, keys: { p256dh: string; auth: string }) {
    const existing = await this.subs.findOne({ where: { endpoint } });
    return this.subs.save({ ...existing, userId, endpoint, keys });
  }

  removeSubscription(userId: string, endpoint: string) {
    return this.subs.delete({ userId, endpoint });
  }
}

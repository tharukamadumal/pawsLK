import { mockRepo, user } from '../testing';
import { MessagesService } from './messages.module';

describe('MessagesService', () => {
  const repo = mockRepo();
  const bookings = { getFor: vi.fn() };
  const notifications = { notify: vi.fn() };
  const svc = new MessagesService(repo as any, bookings as any, notifications as any);
  const booking = { id: 'b1', ownerId: 'o1', provider: { userId: 'pu1' } };

  beforeEach(() => { vi.clearAllMocks(); bookings.getFor.mockResolvedValue(booking); });

  it('lists messages oldest first after the access check', async () => {
    repo.find.mockResolvedValue([{ id: 'm1' }]);
    expect(await svc.list(user({ id: 'o1' }), 'b1')).toHaveLength(1);
    expect(bookings.getFor).toHaveBeenCalled();
    expect(repo.find.mock.calls[0][0].order).toEqual({ createdAt: 'ASC' });
  });
  it('owner message notifies the provider', async () => {
    await svc.send(user({ id: 'o1', name: 'Olive' }), 'b1', 'Hi');
    expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({ bookingId: 'b1', senderId: 'o1', text: 'Hi' }));
    expect(notifications.notify).toHaveBeenCalledWith('pu1', 'message.received', expect.any(String), 'Hi', expect.anything());
  });
  it('provider message notifies the owner and truncates the preview', async () => {
    await svc.send(user({ id: 'pu1' }), 'b1', 'x'.repeat(300));
    expect(notifications.notify.mock.calls[0][0]).toBe('o1');
    expect(notifications.notify.mock.calls[0][3]).toHaveLength(140);
  });
});

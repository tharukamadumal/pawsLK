import { ConflictException, NotFoundException } from '@nestjs/common';
import { mockRepo } from '../testing';
import { PetsService } from './pets.module';

describe('PetsService', () => {
  const repo = mockRepo();
  const svc = new PetsService(repo as any);
  beforeEach(() => vi.clearAllMocks());

  it('lists only the owner pets', async () => {
    repo.find.mockResolvedValue([{ id: 'p1' }]);
    expect(await svc.list('o1')).toHaveLength(1);
    expect(repo.find.mock.calls[0][0].where).toEqual({ ownerId: 'o1' });
  });
  it('creates a pet for the owner', async () => {
    await svc.create('o1', { name: 'Bruno', species: 'Dog' });
    expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({ ownerId: 'o1', name: 'Bruno' }));
  });
  it('get throws when the pet is not the owner’s', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(svc.get('o1', 'p1')).rejects.toThrow(NotFoundException);
  });
  it('updates fields', async () => {
    repo.findOne.mockResolvedValue({ id: 'p1', name: 'Old' });
    expect(await svc.update('o1', 'p1', { name: 'New' })).toMatchObject({ id: 'p1', name: 'New' });
  });
  it('removes a pet', async () => {
    repo.findOne.mockResolvedValue({ id: 'p1' });
    await svc.remove('o1', 'p1');
    expect(repo.remove).toHaveBeenCalled();
  });
  it('blocks deleting a pet used in a booking', async () => {
    repo.findOne.mockResolvedValue({ id: 'p1' });
    repo.remove.mockRejectedValue(new Error('fk'));
    await expect(svc.remove('o1', 'p1')).rejects.toThrow(ConflictException);
  });
});

import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { mockRepo } from '../testing';
import { PlacesService } from './places.service';

describe('PlacesService', () => {
  const repo = mockRepo();
  const svc = new PlacesService(repo as any);
  const rows = [
    { id: 'a', offerings: ['Vaccinations', 'Surgery'] },
    { id: 'b', offerings: ['Dog food', 'Leashes'] },
  ];
  beforeEach(() => { vi.clearAllMocks(); repo.find.mockResolvedValue(rows); });

  describe('search', () => {
    it('only returns approved places', async () => {
      await svc.search({});
      expect(repo.find.mock.calls[0][0].where).toMatchObject({ status: 'approved' });
    });
    it('filters by kind, city and appointment in the query', async () => {
      await svc.search({ kind: 'clinic', city: 'Kandy', appointment: 'required' });
      const w = repo.find.mock.calls[0][0].where;
      expect(w).toMatchObject({ kind: 'clinic', appointmentRequired: true });
      expect(w.city).toBeDefined();
    });
    it('walk-in means no appointment needed', async () => {
      await svc.search({ appointment: 'walk-in' });
      expect(repo.find.mock.calls[0][0].where.appointmentRequired).toBe(false);
    });
    it('searches name, city and about for q', async () => {
      await svc.search({ q: 'vet' });
      expect(repo.find.mock.calls[0][0].where).toHaveLength(3);
    });
    it('filters by part of a service or item name, case-insensitively', async () => {
      expect((await svc.search({ offering: 'VACCIN' })).map((p: any) => p.id)).toEqual(['a']);
      expect((await svc.search({ offering: 'food' })).map((p: any) => p.id)).toEqual(['b']);
      expect(await svc.search({ offering: 'grooming' })).toEqual([]);
    });
  });

  it('getPublic 404s for unknown or unapproved places', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(svc.getPublic('x')).rejects.toThrow(NotFoundException);
    expect(repo.findOne.mock.calls[0][0].where).toEqual({ id: 'x', status: 'approved' });
  });
  it('getPublic returns an approved place', async () => {
    repo.findOne.mockResolvedValue({ id: 'a' });
    expect(await svc.getPublic('a')).toEqual({ id: 'a' });
  });
  it('mine rejects users without a listing', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(svc.mine('u1')).rejects.toThrow(ForbiddenException);
  });
  it('updateMine merges changes', async () => {
    repo.findOne.mockResolvedValue({ id: 'a', name: 'Old' });
    expect(await svc.updateMine('u1', { name: 'New', phones: ['+94 11 234 5678'] })).toMatchObject({ id: 'a', name: 'New', phones: ['+94 11 234 5678'] });
  });
  it('create makes an approved, ownerless listing', async () => {
    expect(await svc.create({ name: 'City Vet', kind: 'clinic' })).toMatchObject({ name: 'City Vet', userId: null, status: 'approved' });
  });
});

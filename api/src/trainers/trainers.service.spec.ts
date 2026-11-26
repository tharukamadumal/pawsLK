import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { mockRepo } from '../testing';
import { TrainersService } from './trainers.service';

describe('TrainersService', () => {
  const repo = mockRepo();
  const svc = new TrainersService(repo as any);
  const rows = [
    { id: 'a', specialties: ['Obedience', 'Puppy training'], modes: ['At centre'], species: ['Dogs'] },
    { id: 'b', specialties: ['Agility'], modes: ['Online', 'At your home'], species: ['Dogs', 'Cats'] },
  ];
  beforeEach(() => { vi.clearAllMocks(); repo.find.mockResolvedValue(rows); });

  describe('search', () => {
    it('only returns approved trainers', async () => {
      await svc.search({});
      expect(repo.find.mock.calls[0][0].where).toMatchObject({ status: 'approved' });
    });
    it('applies kind, city and price filters in the query', async () => {
      await svc.search({ kind: 'company', city: 'Kandy', maxPrice: 3000 });
      const w = repo.find.mock.calls[0][0].where;
      expect(w.kind).toBe('company');
      expect(w.city).toBeDefined();
      expect(w.pricePerSession).toBeDefined();
    });
    it('searches name, city or about for q', async () => {
      await svc.search({ q: 'puppy' });
      expect(repo.find.mock.calls[0][0].where).toHaveLength(3);
    });
    it('filters by specialty case-insensitively', async () => {
      expect((await svc.search({ specialty: 'agility' })).map((t: any) => t.id)).toEqual(['b']);
    });
    it('filters by session type', async () => {
      expect((await svc.search({ mode: 'at centre' })).map((t: any) => t.id)).toEqual(['a']);
    });
    it('filters by species', async () => {
      expect((await svc.search({ species: 'cats' })).map((t: any) => t.id)).toEqual(['b']);
    });
    it('combines array filters', async () => {
      expect(await svc.search({ specialty: 'Agility', mode: 'At centre' })).toEqual([]);
    });
  });

  it('getPublic 404s for unknown or unapproved trainers', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(svc.getPublic('x')).rejects.toThrow(NotFoundException);
  });
  it('getPublic returns an approved trainer', async () => {
    repo.findOne.mockResolvedValue({ id: 'a' });
    expect(await svc.getPublic('a')).toEqual({ id: 'a' });
    expect(repo.findOne.mock.calls[0][0].where).toEqual({ id: 'a', status: 'approved' });
  });
  it('mine rejects users without a trainer profile', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(svc.mine('u1')).rejects.toThrow(ForbiddenException);
  });
  it('updateMine merges changes', async () => {
    repo.findOne.mockResolvedValue({ id: 'a', pricePerSession: 1000 });
    expect(await svc.updateMine('u1', { pricePerSession: 2000, about: 'Hi' })).toMatchObject({ id: 'a', pricePerSession: 2000, about: 'Hi' });
  });
});

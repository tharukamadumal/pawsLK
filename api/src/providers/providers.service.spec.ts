import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { mockQb, mockRepo } from '../testing';
import { ProvidersService } from './providers.service';

describe('ProvidersService', () => {
  const providers = mockRepo(); const availability = mockRepo(); const bookings = mockRepo();
  const svc = new ProvidersService(providers as any, availability as any, bookings as any);
  beforeEach(() => vi.clearAllMocks());

  describe('search', () => {
    it('only returns approved providers', async () => {
      providers.find.mockResolvedValue([]);
      await svc.search({});
      expect(providers.find.mock.calls[0][0].where).toMatchObject({ status: 'approved' });
    });
    it('applies type and city filters', async () => {
      providers.find.mockResolvedValue([]);
      await svc.search({ type: 'Daycare', city: 'Kandy' });
      expect(providers.find.mock.calls[0][0].where).toMatchObject({ type: 'Daycare' });
      expect(providers.find.mock.calls[0][0].where.city).toBeDefined();
    });
    it('searches name or about when q is set', async () => {
      providers.find.mockResolvedValue([]);
      await svc.search({ q: 'garden' });
      expect(providers.find.mock.calls[0][0].where).toHaveLength(3); // name, city, about
    });
    it('filters by species case-insensitively', async () => {
      providers.find.mockResolvedValue([{ species: ['Dogs'] }, { species: ['Cats'] }]);
      expect(await svc.search({ species: 'cats' })).toEqual([{ species: ['Cats'] }]);
    });
  });

  it('getPublic throws for unknown/unapproved provider', async () => {
    providers.findOne.mockResolvedValue(null);
    await expect(svc.getPublic('p1')).rejects.toThrow(NotFoundException);
  });
  it('mine throws when the user has no provider profile', async () => {
    providers.findOne.mockResolvedValue(null);
    await expect(svc.mine('u1')).rejects.toThrow(ForbiddenException);
  });
  it('updateMine merges changes into the listing', async () => {
    providers.findOne.mockResolvedValue({ id: 'p1', price: 100 });
    expect(await svc.updateMine('u1', { price: 200 })).toMatchObject({ id: 'p1', price: 200 });
  });

  describe('remaining', () => {
    it('subtracts bookings from capacity and honours overrides', async () => {
      providers.findOneByOrFail.mockResolvedValue({ capacity: 2 });
      availability.find.mockResolvedValue([{ date: '2026-12-02', capacity: 0 }]);
      bookings.createQueryBuilder.mockReturnValue(mockQb([{ fromDate: '2026-12-01', toDate: '2026-12-03' }]));
      const out = await svc.remaining('p1', '2026-12-01', '2026-12-03');
      expect(out).toEqual([
        { date: '2026-12-01', capacity: 2, booked: 1, available: 1 },
        { date: '2026-12-02', capacity: 0, booked: 1, available: 0 },
        { date: '2026-12-03', capacity: 2, booked: 0, available: 2 },
      ]);
    });
  });

  describe('publicAvailability', () => {
    it('requires a valid range', async () => {
      await expect(svc.publicAvailability('p1', '', '')).rejects.toThrow(BadRequestException);
      await expect(svc.publicAvailability('p1', '2026-12-05', '2026-12-01')).rejects.toThrow(BadRequestException);
    });
    it('rejects ranges over a year', async () => {
      await expect(svc.publicAvailability('p1', '2026-01-01', '2028-01-01')).rejects.toThrow('Range too large');
    });
    it('returns capacity for an approved provider', async () => {
      providers.findOne.mockResolvedValue({ id: 'p1' });
      providers.findOneByOrFail.mockResolvedValue({ capacity: 1 });
      availability.find.mockResolvedValue([]);
      bookings.createQueryBuilder.mockReturnValue(mockQb([]));
      expect(await svc.publicAvailability('p1', '2026-12-01', '2026-12-01')).toHaveLength(1);
    });
  });

  describe('mineAvailability', () => {
    it('requires a valid range', async () => {
      await expect(svc.mineAvailability('u1', '', '')).rejects.toThrow(BadRequestException);
    });
    it('works for a not-yet-approved provider', async () => {
      providers.findOne.mockResolvedValue({ id: 'p1', status: 'pending' });
      providers.findOneByOrFail.mockResolvedValue({ capacity: 3 });
      availability.find.mockResolvedValue([]);
      bookings.createQueryBuilder.mockReturnValue(mockQb([]));
      expect(await svc.mineAvailability('u1', '2026-12-01', '2026-12-02')).toHaveLength(2);
    });
  });

  it('setAvailability upserts per date', async () => {
    providers.findOne.mockResolvedValue({ id: 'p1' });
    const res = await svc.setAvailability('u1', { dates: [{ date: '2026-12-01', capacity: 0 }] });
    expect(availability.upsert).toHaveBeenCalledWith([{ providerId: 'p1', date: '2026-12-01', capacity: 0 }], ['providerId', 'date']);
    expect(res).toEqual({ updated: 1 });
  });
});

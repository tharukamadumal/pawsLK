import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ListingDetailsDto, MAX_PHOTOS } from './listing.dto';

const check = async (body: object) => validate(plainToInstance(ListingDetailsDto, body), { whitelist: true, forbidNonWhitelisted: true });
const messages = (errs: Awaited<ReturnType<typeof check>>) => errs.flatMap((e) => Object.values(e.constraints ?? {}));

describe('ListingDetailsDto', () => {
  it('accepts a complete valid payload', async () => {
    const errs = await check({
      photos: ['/uploads/a.jpg', '/uploads/b-1.png'], phones: ['+94 11 234 5678', '0771234567'], address: '12 Main St', lat: 6.9271, lng: 79.8612,
      openingHours: { mon: { open: '09:00', close: '17:30' }, sun: null }, holidays: [{ date: '2026-12-25', label: 'Christmas' }], appointmentRequired: true,
    });
    expect(errs).toEqual([]);
  });
  it('accepts an empty payload and null coordinates (to clear a location)', async () => {
    expect(await check({})).toEqual([]);
    expect(await check({ lat: null, lng: null })).toEqual([]);
  });

  describe('photos', () => {
    it(`allows at most ${MAX_PHOTOS}`, async () => {
      const six = Array.from({ length: 6 }, (_, i) => `/uploads/${i}.jpg`);
      expect(await check({ photos: six })).toEqual([]);
      expect(messages(await check({ photos: [...six, '/uploads/7.jpg'] }))).toContain('A listing can have at most 6 photos');
    });
    it('only accepts uploaded files, not arbitrary URLs or paths', async () => {
      for (const bad of ['https://evil.com/a.jpg', '/etc/passwd', '/uploads/../secret', '/uploads/']) {
        expect(messages(await check({ photos: [bad] }))).toContain('photos must be uploaded files');
      }
    });
  });

  describe('socialLinks', () => {
    it('accepts http(s) links for the known networks and blanks', async () => {
      expect(await check({ socialLinks: { facebook: 'https://facebook.com/happytails', instagram: 'http://instagram.com/ht', tiktok: '', website: 'https://ht.lk' } })).toEqual([]);
    });
    it('rejects non-http schemes, unknown networks and non-objects', async () => {
      for (const bad of [{ facebook: 'javascript:alert(1)' }, { facebook: 'facebook.com/x' }, { myspace: 'https://x.com' }, { instagram: 'https://a b.com' }, [], 'x', { facebook: 5 }]) {
        expect(messages(await check({ socialLinks: bad }))).toContain('socialLinks must use facebook, instagram, tiktok or website with http(s) links');
      }
    });
    it('rejects very long links', async () => {
      expect(await check({ socialLinks: { website: `https://x.com/${'a'.repeat(200)}` } })).not.toEqual([]);
    });
  });

  describe('phones', () => {
    it('rejects invalid numbers', async () => {
      for (const bad of ['abc', '12', 'call me maybe']) expect(await check({ phones: [bad] })).not.toEqual([]);
    });
    it('allows at most 5', async () => {
      expect(await check({ phones: Array(6).fill('0771234567') })).not.toEqual([]);
    });
  });

  it('validates coordinates', async () => {
    expect(await check({ lat: 91 })).not.toEqual([]);
    expect(await check({ lng: -181 })).not.toEqual([]);
    expect(await check({ lat: 'north' })).not.toEqual([]);
  });

  describe('openingHours', () => {
    it('rejects unknown days, bad times and open >= close', async () => {
      expect(await check({ openingHours: { funday: { open: '09:00', close: '17:00' } } })).not.toEqual([]);
      expect(await check({ openingHours: { mon: { open: '9am', close: '17:00' } } })).not.toEqual([]);
      expect(await check({ openingHours: { mon: { open: '25:00', close: '26:00' } } })).not.toEqual([]);
      expect(await check({ openingHours: { mon: { open: '17:00', close: '09:00' } } })).not.toEqual([]);
      expect(await check({ openingHours: { mon: { open: '09:00', close: '09:00' } } })).not.toEqual([]);
    });
    it('rejects non-objects and incomplete days', async () => {
      expect(await check({ openingHours: 'always' })).not.toEqual([]);
      expect(await check({ openingHours: [] })).not.toEqual([]);
      expect(await check({ openingHours: { mon: {} } })).not.toEqual([]);
    });
  });

  it('validates holidays', async () => {
    expect(await check({ holidays: [{ date: 'tomorrow', label: 'x' }] })).not.toEqual([]);
    expect(await check({ holidays: [{ date: '2026-12-25' }] })).not.toEqual([]);
    expect(await check({ holidays: Array(61).fill({ date: '2026-12-25', label: 'x' }) })).not.toEqual([]);
  });

  it('rejects unknown fields', async () => {
    expect(await check({ status: 'approved' })).not.toEqual([]);
  });
});

import { diffDays, occupiedDates, toDay, units } from './dates';

describe('dates', () => {
  it('toDay formats Date and trims strings', () => {
    expect(toDay(new Date('2026-11-02T10:00:00Z'))).toBe('2026-11-02');
    expect(toDay('2026-11-02T10:00:00Z')).toBe('2026-11-02');
  });
  it('diffDays counts days between dates', () => expect(diffDays('2026-11-01', '2026-11-04')).toBe(3));
  it('units is at least 1 for same-day stays', () => {
    expect(units('2026-11-01', '2026-11-01')).toBe(1);
    expect(units('2026-11-01', '2026-11-04')).toBe(3);
  });
  it('occupiedDates excludes the checkout day', () => {
    expect(occupiedDates('2026-11-01', '2026-11-03')).toEqual(['2026-11-01', '2026-11-02']);
    expect(occupiedDates('2026-11-05', '2026-11-05')).toEqual(['2026-11-05']);
  });
});

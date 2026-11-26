/** Shared helpers for unit tests. */
export const mockRepo = () => ({
  find: vi.fn(), findOne: vi.fn(), findOneOrFail: vi.fn(), findOneByOrFail: vi.fn(),
  save: vi.fn(async (x: unknown) => x), create: vi.fn((x: unknown) => x),
  exists: vi.fn(), count: vi.fn(), update: vi.fn(), delete: vi.fn(), remove: vi.fn(),
  upsert: vi.fn(), createQueryBuilder: vi.fn(),
});
export type MockRepo = ReturnType<typeof mockRepo>;

/** Chainable query builder stub; terminal calls resolve to `result`. */
export const mockQb = (result: unknown = []) => {
  const qb: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const m of ['where', 'andWhere', 'orderBy', 'update', 'set']) qb[m] = vi.fn(() => qb);
  qb.getMany = vi.fn(async () => result);
  qb.getOne = vi.fn(async () => result);
  qb.execute = vi.fn(async () => ({}));
  return qb;
};

export const user = (over: Record<string, unknown> = {}) => ({ id: 'u1', name: 'Sam', email: 's@x.com', role: 'owner', status: 'active', ...over }) as any;

import "dotenv/config";
/** End-to-end smoke test against a running API (npm run start:dev) with a fresh/seeded DB. */
const BASE = process.env.API ?? 'http://localhost:4000/api';
let failures = 0;

async function call(method: string, path: string, token?: string, body?: unknown) {
  const res = await fetch(BASE + path, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}
function check(name: string, cond: boolean, extra?: unknown) {
  if (!cond) failures++;
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  ' + JSON.stringify(extra)}`);
}
const login = async (email: string, password = 'password123') => (await call('POST', '/auth/login', undefined, { email, password })).body.accessToken as string;
const day = (offset: number) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);

(async () => {
  const [admin, owner, prov1, prov4] = await Promise.all([login(process.env.ADMIN_EMAIL ?? 'admin@pawslk.test', process.env.ADMIN_PASSWORD), login('sanduni@pawslk.test'), login('provider1@pawslk.test'), login('provider4@pawslk.test')]);

  const list = await call('GET', '/providers');
  check('public provider search hides pending', list.status === 200 && list.body.length === 4 && !list.body.some((p: any) => p.name.startsWith('Kavindu')), list.body);
  check('search filter by type', (await call('GET', '/providers?type=Daycare')).body.length === 1);
  check('protected route needs auth', (await call('GET', '/pets')).status === 401);
  check('role guard: owner cannot hit admin', (await call('GET', '/admin/providers', owner)).status === 403);

  const email = `new${Date.now()}@pawslk.test`;
  const reg = await call('POST', '/auth/register', undefined, { email, password: 'password123', name: 'New Owner', role: 'owner', acceptTos: true });
  check('register owner', reg.status === 201 && !!reg.body.accessToken, reg.body);
  check('register requires ToS', (await call('POST', '/auth/register', undefined, { email: 'x@y.com', password: 'password123', name: 'X', role: 'owner', acceptTos: false })).status === 400);

  const pending = await call('GET', '/admin/providers?status=pending', admin);
  check('admin sees pending provider', pending.body.length >= 1, pending.body);
  const target = list.body.find((p: any) => p.name === 'Happy Tails Retreat');

  const pets = (await call('GET', '/pets', owner)).body;
  const bruno = pets.find((p: any) => p.name === 'Bruno');
  const booking = { providerId: target.id, petId: bruno.id, service: 'Overnight boarding', from: day(1), to: day(4), notes: 'test', consent: true };
  check('booking needs consent', (await call('POST', '/bookings', owner, { ...booking, consent: false })).status === 400);
  const created = await call('POST', '/bookings', owner, booking);
  check('create booking (price = 3 nights × 3500)', created.status === 201 && created.body.total === 10500 && created.body.status === 'requested', created.body);
  const id = created.body.id;

  check('provider sees request', (await call('GET', '/bookings', prov1)).body.some((b: any) => b.id === id));
  check('owner cannot confirm own booking', (await call('PATCH', `/bookings/${id}/confirm`, owner)).status === 403);
  check('pet profile hidden before confirm', (await call('GET', `/bookings/${id}/pet`, prov1)).status === 403);
  check('log rejected before check-in', (await call('POST', `/bookings/${id}/logs`, prov1, { type: 'Feeding' })).status === 409);
  check('provider confirms', (await call('PATCH', `/bookings/${id}/confirm`, prov1)).body.status === 'confirmed');
  check('pet profile shared after confirm', (await call('GET', `/bookings/${id}/pet`, prov1)).body.name === 'Bruno');
  check('check-in', (await call('PATCH', `/bookings/${id}/check-in`, prov1)).body.status === 'checked_in');
  check('other provider cannot see booking', (await call('GET', `/bookings/${id}`, prov4)).status === 404);

  const clientId = `c-${Date.now()}`;
  const task = await call('POST', `/bookings/${id}/tasks`, prov1, { type: 'Medication', title: 'Joint supplement', dueAt: new Date(Date.now() - 30 * 60_000).toISOString() });
  check('create task', task.status === 201, task.body);
  const l1 = await call('POST', `/bookings/${id}/logs`, prov1, { type: 'Feeding', text: 'Ate everything', clientId });
  check('add log', l1.status === 201, l1.body);
  const sync = await call('POST', `/bookings/${id}/logs/sync`, prov1, { logs: [{ type: 'Feeding', text: 'Ate everything', clientId }, { type: 'Walk', text: '35 min', clientId: clientId + 'w', occurredAt: new Date(Date.now() - 3600_000).toISOString() }] });
  check('offline sync is idempotent', sync.body.results[0].duplicate === true && sync.body.results[1].ok && !sync.body.results[1].duplicate, sync.body);
  check('owner cannot write logs', (await call('POST', `/bookings/${id}/logs`, owner, { type: 'Walk' })).status === 403);

  const sum = await call('GET', `/bookings/${id}/summary`, owner);
  check('daily summary', sum.body.totalUpdates === 2 && sum.body.tasks.missed.length === 1, sum.body);
  const tasks = (await call('GET', `/bookings/${id}/tasks`, owner)).body;
  check('overdue task reported as missed', tasks[0].status === 'missed', tasks);
  await call('POST', `/bookings/${id}/logs`, prov1, { type: 'Medication', text: 'Given late' });
  check('late medication log completes the task', (await call('GET', `/bookings/${id}/tasks`, owner)).body[0].status === 'done');

  check('owner sends message', (await call('POST', `/bookings/${id}/messages`, owner, { text: 'Thanks!' })).status === 201);
  check('provider reads message', (await call('GET', `/bookings/${id}/messages`, prov1)).body.length === 1);
  check('provider reports incident', (await call('POST', `/bookings/${id}/incidents`, prov1, { severity: 'Low', summary: 'Minor scratch' })).status === 201);
  check('admin sees incident', (await call('GET', '/admin/incidents?status=open', admin)).body.length >= 1);
  check('provider marks paid', (await call('POST', `/bookings/${id}/payment`, prov1, { paid: true })).body.paid === true);
  check('complete', (await call('PATCH', `/bookings/${id}/complete`, prov1)).body.status === 'completed');
  check('invalid transition rejected', (await call('PATCH', `/bookings/${id}/cancel`, owner)).status === 409);

  const notes = (await call('GET', '/notifications', owner)).body;
  check('owner got notifications', notes.length >= 4, notes.length);

  const own = await call('PUT', '/provider/me', prov4, { price: 2000 });
  check('pending provider can edit listing', own.body.price === 2000);
  await call('PATCH', `/admin/providers/${pending.body[0].id}/approve`, admin);
  check('approval publishes listing', (await call('GET', '/providers')).body.length === 5);
  check('data export', (await call('GET', '/me/export', owner)).body.pets.length >= 2);

  // pet training
  const trainers = await call('GET', '/trainers');
  check('public trainer search hides pending', trainers.status === 200 && trainers.body.length === 3, trainers.body);
  check('trainer filter by kind', (await call('GET', '/trainers?kind=individual')).body.length === 1);
  check('trainer filter by specialty', (await call('GET', '/trainers?specialty=agility')).body.length === 1);
  const acad = trainers.body.find((x: any) => x.name.startsWith('Pawfect'));
  check('public view hides private fields', acad && !('verificationDocs' in acad) && !('userId' in acad), acad);
  const tr1 = await login('trainer1@pawslk.test');
  const tdto = { trainerId: acad.id, petId: bruno.id, programme: 'Obedience', mode: 'At centre', startDate: day(2), sessions: 4, notes: 'recall' };
  check('training: bad programme rejected', (await call('POST', '/training-bookings', owner, { ...tdto, programme: 'Flying' })).status === 400);
  check('training: trainer cannot book', (await call('POST', '/training-bookings', tr1, tdto)).status === 403);
  const tb = await call('POST', '/training-bookings', owner, tdto);
  check('training: request total = 4 × 4500', tb.status === 201 && tb.body.total === 18000, tb.body);
  check('trainer sees request with owner', (await call('GET', '/training-bookings', tr1)).body.some((b: any) => b.id === tb.body.id && b.owner));
  check('owner cannot confirm', (await call('PATCH', `/training-bookings/${tb.body.id}/confirm`, owner)).status === 403);
  check('trainer confirms', (await call('PATCH', `/training-bookings/${tb.body.id}/confirm`, tr1)).body.status === 'confirmed');
  check('trainer marks paid', (await call('POST', `/training-bookings/${tb.body.id}/payment`, tr1, { paid: true })).body.paid === true);
  check('trainer completes', (await call('PATCH', `/training-bookings/${tb.body.id}/complete`, tr1)).body.status === 'completed');
  check('other trainer cannot see it', (await call('GET', `/training-bookings/${tb.body.id}`, await login('trainer2@pawslk.test'))).status === 404);
  const pendT = await call('GET', '/admin/trainers?status=pending', admin);
  check('admin sees pending trainer', pendT.body.length === 1, pendT.body);
  await call('PATCH', `/admin/trainers/${pendT.body[0].id}/approve`, admin);
  check('approval publishes trainer', (await call('GET', '/trainers')).body.length === 4);
  const newT = await call('POST', '/auth/register', undefined, { email: `tr${Date.now()}@pawslk.test`, password: 'password123', name: 'Co', role: 'trainer', trainerKind: 'company', businessName: 'K9 Co', acceptTos: true });
  check('register trainer company', newT.status === 201 && newT.body.user.role === 'trainer', newT.body);
  check('new trainer has a pending profile', (await call('GET', '/trainer/me', newT.body.accessToken)).body.kind === 'company');

  // clinics & shops
  const places = await call('GET', '/places');
  check('public places hide pending', places.status === 200 && places.body.length === 6 && !places.body.some((p: any) => p.status !== 'approved'), places.body.length);
  check('places filter by kind', (await call('GET', '/places?kind=shop')).body.length === 3);
  check('places filter by service', (await call('GET', '/places?offering=vaccin')).body.length === 3);
  check('places filter walk-in', (await call('GET', '/places?kind=clinic&appointment=walk-in')).body.length === 2);
  const city = places.body.find((p: any) => p.name === 'City Veterinary Hospital');
  check('place has hours, location and no private fields', city.openingHours.mon.open === '08:00' && city.lat > 6 && !('verificationDocs' in city) && !('userId' in city), city);
  const biz = await login('business1@pawslk.test');
  const mine = await call('PUT', '/place/me', biz, { about: 'Updated', phones: ['+94 11 111 2222'], photos: ['/uploads/a.jpg'], holidays: [{ date: '2026-12-25', label: 'Christmas' }] });
  check('business edits own listing', mine.status === 200 && mine.body.about === 'Updated', mine.body);
  check('more than 6 photos rejected', (await call('PUT', '/place/me', biz, { photos: Array.from({ length: 7 }, (_, i) => `/uploads/${i}.jpg`) })).status === 400);
  check('non-upload photo URL rejected', (await call('PUT', '/place/me', biz, { photos: ['https://evil.com/x.jpg'] })).status === 400);
  check('bad opening hours rejected', (await call('PUT', '/place/me', biz, { openingHours: { mon: { open: '18:00', close: '09:00' } } })).status === 400);
  check('owner cannot edit a place', (await call('PUT', '/place/me', owner, { about: 'x' })).status === 403);
  const adminPlaces = await call('GET', '/admin/places?status=pending', admin);
  check('admin sees pending place', adminPlaces.body.length === 1, adminPlaces.body);
  await call('PATCH', `/admin/places/${adminPlaces.body[0].id}/approve`, admin);
  check('approval publishes place', (await call('GET', '/places')).body.length === 7);
  const newPlace = await call('POST', '/admin/places', admin, { name: 'Admin Added Vet', kind: 'clinic', city: 'Matara', offerings: ['Vaccinations'] });
  check('admin adds a listing directly', newPlace.status === 201 && newPlace.body.status === 'approved' && newPlace.body.userId === null, newPlace.body);
  check('owner cannot add listings', (await call('POST', '/admin/places', owner, { name: 'x', kind: 'shop' })).status === 403);
  check('admin deactivates a place', (await call('PATCH', `/admin/listings/place/${newPlace.body.id}/deactivate`, admin)).body.status === 'inactive');
  check('deactivated place disappears from search', !(await call('GET', '/places')).body.some((p: any) => p.id === newPlace.body.id));
  check('deactivated place is not viewable', (await call('GET', `/places/${newPlace.body.id}`)).status === 404);
  check('admin reactivates', (await call('PATCH', `/admin/listings/place/${newPlace.body.id}/activate`, admin)).body.status === 'approved');
  check('cannot deactivate twice', (await call('PATCH', `/admin/listings/place/${newPlace.body.id}/deactivate`, admin)).status === 200 && (await call('PATCH', `/admin/listings/place/${newPlace.body.id}/deactivate`, admin)).status === 409);
  check('admin deactivates a care provider', (await call('PATCH', `/admin/listings/provider/${target.id}/deactivate`, admin)).body.status === 'inactive');
  check('inactive provider hidden from search', !(await call('GET', '/providers')).body.some((p: any) => p.id === target.id));
  check('inactive provider cannot be booked', (await call('POST', '/bookings', owner, { providerId: target.id, petId: bruno.id, service: 'Overnight boarding', from: day(10), to: day(12), consent: true })).status === 404);
  check('admin deactivates a trainer', (await call('PATCH', `/admin/listings/trainer/${acad.id}/deactivate`, admin)).body.status === 'inactive');
  check('unknown listing kind rejected', (await call('PATCH', `/admin/listings/hotel/${acad.id}/deactivate`, admin)).status === 400);
  check('provider keeps hours/location fields', (await call('GET', `/providers`)).body.every((p: any) => 'openingHours' in p && 'lat' in p && 'photos' in p));
  const bizReg = await call('POST', '/auth/register', undefined, { email: `biz${Date.now()}@pawslk.test`, password: 'password123', name: 'Shop Owner', role: 'business', placeKind: 'shop', businessName: 'New Shop', acceptTos: true });
  check('register business (shop)', bizReg.status === 201 && bizReg.body.user.role === 'business', bizReg.body);
  check('new shop listing is pending', (await call('GET', '/place/me', bizReg.body.accessToken)).body.status === 'pending');

  console.log(failures ? `\n${failures} FAILED` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})();

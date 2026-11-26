import 'reflect-metadata';
import * as bcrypt from 'bcryptjs';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { randomBytes } from 'crypto';
import { ALL_ENTITIES, Booking, CareLog, CareTask, OpeningHours, Pet, Place, Provider, Trainer, TrainingBooking, User } from './entities';

const t = (open: string, close: string) => ({ open, close });
/** Mon–Fri hours, optional Saturday hours, Sunday closed unless `sun` is given. */
const week = (open: string, close: string, sat?: [string, string], sun?: [string, string]): OpeningHours => ({
  mon: t(open, close), tue: t(open, close), wed: t(open, close), thu: t(open, close), fri: t(open, close),
  sat: sat ? t(...sat) : null, sun: sun ? t(...sun) : null,
});
const holidays = [{ date: '2026-12-25', label: 'Christmas Day' }, { date: '2027-01-01', label: "New Year's Day" }, { date: '2027-04-14', label: 'Sinhala & Tamil New Year' }];

/** Seeds demo data mirroring the web prototype's mock data. Idempotent; pass `--reset` to wipe the database first. All passwords: `password123`. */
async function main() {
  const ds = await new DataSource({ type: 'postgres', url: process.env.DATABASE_URL, entities: ALL_ENTITIES, synchronize: true }).initialize();
  if (process.argv.includes('--reset')) await ds.synchronize(true); // drops all tables first
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = async (email: string, name: string, role: User['role'], hash = passwordHash) =>
    (await ds.getRepository(User).findOne({ where: { email } })) ?? ds.getRepository(User).save({ email, name, role, passwordHash: hash, tosAcceptedAt: new Date() });

  const adminHash = process.env.ADMIN_PASSWORD ? await bcrypt.hash(process.env.ADMIN_PASSWORD, 10) : passwordHash;
  await user(process.env.ADMIN_EMAIL ?? 'admin@pawslk.test', 'PawsLK Admin', 'admin', adminHash);
  const owner = await user('sanduni@pawslk.test', 'Sanduni Silva', 'owner');

  const providers: Partial<Provider>[] = [
    { name: 'Happy Tails Retreat', type: 'Boarding', city: 'Colombo 07', price: 3500, rating: 4.9, reviews: 128, emoji: '🏡', services: ['Overnight boarding', 'Daily walks', 'Medication handling', 'Grooming'], species: ['Dogs', 'Cats'], about: 'Air-conditioned suites, a fenced garden and a vet on call. Owners get timestamped updates for every feed, walk and nap.', cancellation: 'Free cancellation up to 48 hours before check-in.' },
    { name: 'Paws & Play Daycare', type: 'Daycare', city: 'Nugegoda', price: 2200, rating: 4.7, reviews: 86, emoji: '🎾', services: ['Full-day daycare', 'Group play', 'Training basics'], species: ['Dogs'], about: 'Small-group daycare with trained handlers. Perfect for working owners who want their dog active and happy.', cancellation: 'Free cancellation up to 24 hours before drop-off.' },
    { name: "Nimali's Pet Home", type: 'Pet home', city: 'Kandy', price: 2800, rating: 4.8, reviews: 54, emoji: '🛋️', services: ['Home stay', 'Daily walks', 'Senior pet care'], species: ['Dogs', 'Cats', 'Rabbits'], about: "Your pet stays in a quiet family home with a single caregiver, like a holiday at grandma's.", cancellation: '50% refund within 48 hours of check-in.' },
    { name: 'Kavindu — Caregiver', type: 'Caregiver', city: 'Galle', price: 1800, rating: 4.6, reviews: 31, emoji: '🦮', services: ['Visits at your home', 'Dog walking', 'Feeding visits'], species: ['Dogs', 'Cats'], about: 'Vet-student caregiver offering home visits and walks around Galle Fort and Unawatuna.', cancellation: 'Free cancellation up to 12 hours before the visit.', status: 'pending', verificationDocs: 'NIC' },
    { name: 'Whiskers Cat Hotel', type: 'Boarding', city: 'Negombo', price: 2400, rating: 4.8, reviews: 72, emoji: '🐈', services: ['Cat-only boarding', 'Medication handling', 'Play sessions'], species: ['Cats'], about: 'A quiet, cats-only facility with climbing walls, window perches and no barking neighbours.', cancellation: 'Free cancellation up to 72 hours before check-in.' },
  ];
  const providerDetails: Partial<Provider>[] = [
    { socialLinks: { facebook: 'https://facebook.com/happytails.lk', instagram: 'https://instagram.com/happytails.lk' }, address: '14 Alexandra Place, Colombo 07', lat: 6.9147, lng: 79.8612, phones: ['+94 11 234 5678', '+94 77 123 4567'], openingHours: week('07:00', '19:00', ['08:00', '17:00'], ['09:00', '16:00']), appointmentRequired: true },
    { address: '88 High Level Road, Nugegoda', lat: 6.8649, lng: 79.8997, phones: ['+94 11 281 2233'], openingHours: week('06:30', '18:30'), appointmentRequired: false },
    { address: '5 Lady Gordon Drive, Kandy', lat: 7.2906, lng: 80.6337, phones: ['+94 81 222 3344'], openingHours: week('08:00', '18:00', ['08:00', '14:00']), appointmentRequired: true },
    { address: 'Fort Road, Galle', lat: 6.0329, lng: 80.2168, phones: ['+94 76 555 0101'], openingHours: week('09:00', '17:00', ['09:00', '13:00']), appointmentRequired: true },
    { address: '27 Beach Road, Negombo', lat: 7.2008, lng: 79.8737, phones: ['+94 31 222 1100'], openingHours: week('08:00', '18:00', ['08:00', '18:00'], ['08:00', '12:00']), appointmentRequired: true },
  ];
  for (const [i, p0] of providers.entries()) {
    const p = { ...providerDetails[i], holidays, ...p0 };
    const email = `provider${i + 1}@pawslk.test`;
    const u = await user(email, p.name!, 'provider');
    if (!(await ds.getRepository(Provider).exists({ where: { userId: u.id } }))) {
      await ds.getRepository(Provider).save({ status: 'approved', ...p, userId: u.id });
    }
  }

  const trainers: Partial<Trainer>[] = [
    { name: 'Pawfect Training Academy', kind: 'company', city: 'Colombo 05', emoji: '🏫', address: '42 Havelock Road, Colombo 05', specialties: ['Puppy training', 'Obedience', 'Behaviour correction', 'Agility'], species: ['Dogs'], modes: ['At centre', 'Online'], experienceYears: 12, certifications: 'CPDT-KA certified trainers · Kennel Club of Sri Lanka affiliate', languages: ['English', 'Sinhala', 'Tamil'], pricePerSession: 4500, sessionMinutes: 60, rating: 4.9, reviews: 96, about: 'A purpose-built training centre with an indoor arena, small classes and a team of certified trainers. Puppy socialisation, obedience courses and behaviour programmes.' },
    { name: 'Dilan Fernando', kind: 'individual', city: 'Nugegoda', emoji: '🦴', specialties: ['Obedience', 'Leash training', 'Behaviour correction'], species: ['Dogs'], modes: ['At your home', 'At centre'], experienceYears: 7, certifications: 'Diploma in Canine Behaviour', languages: ['English', 'Sinhala'], pricePerSession: 3000, sessionMinutes: 60, rating: 4.8, reviews: 41, about: 'Independent trainer who comes to you. Calm, reward-based training for pulling, barking and jumping up.' },
    { name: 'Happy Hounds Dog School', kind: 'company', city: 'Kandy', emoji: '🐕‍🦺', address: 'Peradeniya Road, Kandy', specialties: ['Puppy training', 'Obedience', 'Therapy & service dog'], species: ['Dogs'], modes: ['At centre'], experienceYears: 9, certifications: 'Assistance Dogs International member', languages: ['English', 'Sinhala'], pricePerSession: 3800, sessionMinutes: 90, rating: 4.7, reviews: 58, about: 'Group classes and private coaching in the hill country, including therapy and service-dog preparation.' },
    { name: 'Anika Perera', kind: 'individual', city: 'Galle', emoji: '🎓', specialties: ['Puppy training', 'Online coaching'], species: ['Dogs', 'Cats'], modes: ['Online', 'At your home'], experienceYears: 4, certifications: 'Certified Dog Trainer (CDT)', languages: ['English', 'Sinhala'], pricePerSession: 2200, sessionMinutes: 45, rating: 4.6, reviews: 19, status: 'pending', verificationDocs: 'NIC + certificate', about: 'Video coaching and home visits for new puppy owners.' },
  ];
  const trainerDetails: Partial<Trainer>[] = [
    { socialLinks: { facebook: 'https://facebook.com/pawfectacademy', instagram: 'https://instagram.com/pawfectacademy' }, lat: 6.8934, lng: 79.8584, phones: ['+94 11 258 7711'], openingHours: week('08:00', '19:00', ['08:00', '16:00']), appointmentRequired: true },
    { lat: 6.8649, lng: 79.8997, phones: ['+94 77 765 4321'], openingHours: week('07:00', '20:00', ['07:00', '20:00'], ['07:00', '12:00']), appointmentRequired: true },
    { lat: 7.2678, lng: 80.5987, phones: ['+94 81 238 4455'], openingHours: week('09:00', '17:00', ['09:00', '13:00']), appointmentRequired: true },
    { lat: 6.0535, lng: 80.2210, phones: ['+94 71 888 9900'], openingHours: week('10:00', '18:00'), appointmentRequired: true },
  ];
  for (const [i, t0] of trainers.entries()) {
    const t = { ...trainerDetails[i], holidays, ...t0 };
    const u = await user(`trainer${i + 1}@pawslk.test`, t.name!, 'trainer');
    if (!(await ds.getRepository(Trainer).exists({ where: { userId: u.id } }))) await ds.getRepository(Trainer).save({ status: 'approved', ...t, userId: u.id });
  }

  const places: Partial<Place>[] = [
    { socialLinks: { facebook: 'https://facebook.com/cityvethospital', instagram: 'https://instagram.com/cityvethospital' }, kind: 'clinic', name: 'City Veterinary Hospital', city: 'Colombo 07', emoji: '🏥', address: '120 Bauddhaloka Mawatha, Colombo 07', lat: 6.9022, lng: 79.8647, phones: ['+94 11 269 1122', '+94 77 900 1122'], openingHours: week('08:00', '20:00', ['08:00', '20:00'], ['09:00', '14:00']), appointmentRequired: false, offerings: ['Vaccinations', 'Surgery', 'Dental care', 'X-ray & lab tests', 'Emergency care'], about: 'Full-service small-animal hospital with an on-site lab and emergency cover. Walk-ins welcome.' },
    { kind: 'clinic', name: 'Kandy Pet Clinic', city: 'Kandy', emoji: '🩺', address: '31 Peradeniya Road, Kandy', lat: 7.2815, lng: 80.6128, phones: ['+94 81 222 7788'], openingHours: week('09:00', '18:00', ['09:00', '13:00']), appointmentRequired: true, offerings: ['Vaccinations', 'Health check-ups', 'Microchipping', 'Deworming'], about: 'Friendly neighbourhood clinic. Please book ahead so we can give your pet our full attention.' },
    { kind: 'clinic', name: 'Galle Animal Care Centre', city: 'Galle', emoji: '🐾', address: 'Matara Road, Galle', lat: 6.0535, lng: 80.2210, phones: ['+94 91 223 4455'], openingHours: week('08:30', '17:30', ['08:30', '12:30']), appointmentRequired: false, offerings: ['Vaccinations', 'Sterilisation', 'Wound care', 'Large-animal visits'], about: 'Serving the south coast, including street-animal rescue and sterilisation programmes.' },
    { socialLinks: { facebook: 'https://facebook.com/paws.claws.store', instagram: 'https://instagram.com/paws.claws.store' }, kind: 'shop', name: 'Paws & Claws Pet Store', city: 'Nugegoda', emoji: '🛍️', address: '45 Stanley Thilakaratne Mawatha, Nugegoda', lat: 6.8721, lng: 79.8895, phones: ['+94 11 281 9090'], openingHours: week('09:00', '20:00', ['09:00', '20:00'], ['10:00', '18:00']), appointmentRequired: false, offerings: ['Dog & cat food', 'Toys & leashes', 'Beds & carriers', 'Grooming supplies'], about: 'Everything for dogs and cats under one roof, with a grooming corner.' },
    { kind: 'shop', name: 'Aqua World Pets', city: 'Colombo 05', emoji: '🐠', address: '9 Havelock Road, Colombo 05', lat: 6.8905, lng: 79.8625, phones: ['+94 77 321 0987'], openingHours: week('10:00', '19:00', ['10:00', '19:00']), appointmentRequired: false, offerings: ['Aquariums & fish', 'Filters & pumps', 'Fish food', 'Birds & small pets'], about: 'Freshwater and marine fish, aquarium set-ups and small-pet supplies.' },
    { kind: 'shop', name: 'The Pet Pantry', city: 'Kandy', emoji: '🥫', address: 'Dalada Veediya, Kandy', lat: 7.2936, lng: 80.6413, phones: ['+94 81 220 5566'], openingHours: week('09:00', '18:00', ['09:00', '15:00']), appointmentRequired: false, offerings: ['Premium dog food', 'Cat food', 'Treats', 'Supplements'], about: 'Specialist food and treats, with nutrition advice from staff.' },
    { kind: 'clinic', name: 'Negombo Pet Care (new)', city: 'Negombo', emoji: '🏥', address: 'Lewis Place, Negombo', lat: 7.2094, lng: 79.8358, phones: ['+94 31 222 6677'], openingHours: week('09:00', '17:00'), appointmentRequired: true, offerings: ['Vaccinations', 'Check-ups'], about: 'New clinic awaiting approval.', status: 'pending', verificationDocs: 'SLVC registration' },
  ];
  const owned = ['City Veterinary Hospital', 'Paws & Claws Pet Store', 'Negombo Pet Care (new)'];
  for (const pl of places) {
    if (await ds.getRepository(Place).exists({ where: { name: pl.name } })) continue;
    const u = owned.includes(pl.name!) ? await user(`business${owned.indexOf(pl.name!) + 1}@pawslk.test`, pl.name!, 'business') : null;
    await ds.getRepository(Place).save({ status: 'approved', holidays, ...pl, userId: u?.id ?? null });
  }

  if (!(await ds.getRepository(Pet).exists({ where: { ownerId: owner.id } }))) {
    await ds.getRepository(Pet).save([
      { ownerId: owner.id, name: 'Bruno', species: 'Dog', breed: 'Labrador Retriever', age: '4 yrs', weight: '29 kg', emoji: '🐕', vaccinated: true, allergies: 'Chicken', medication: 'Joint supplement — 1 tablet with dinner', feeding: '2 cups, 8am & 6pm', vet: 'Dr. Perera, Colombo Pet Clinic', notes: 'Friendly, pulls on the lead when excited.' },
      { ownerId: owner.id, name: 'Luna', species: 'Cat', breed: 'Persian', age: '2 yrs', weight: '4 kg', emoji: '🐈', vaccinated: true, allergies: 'None', medication: 'None', feeding: '½ cup, 3 times a day', vet: 'Dr. Perera, Colombo Pet Clinic', notes: 'Shy with strangers. Needs a hiding box.' },
    ]);
  }
  await seedGuest(ds);
  console.log('Seeded. Logins (password123): sanduni@pawslk.test (owner), provider1..5@pawslk.test (provider4 pending), trainer1..4@pawslk.test (trainer4 pending), business1..3@pawslk.test (clinic/shop owners; business3 pending); admin = ADMIN_EMAIL / ADMIN_PASSWORD from .env; guest mode uses guest@pawslk.test (no password)');
  await ds.destroy();
}
main();

/** Read-only demo owner (nobody can log in as it) with a live booking, so guests see a populated app. */
async function seedGuest(ds: DataSource) {
  const users = ds.getRepository(User);
  const email = process.env.GUEST_EMAIL ?? 'guest@pawslk.test';
  let guest = await users.findOne({ where: { email } });
  if (guest) return;
  guest = await users.save({ email, name: 'Guest (demo)', role: 'owner', passwordHash: await bcrypt.hash(randomBytes(24).toString('hex'), 10), tosAcceptedAt: new Date() });
  const pet = await ds.getRepository(Pet).save({ ownerId: guest.id, name: 'Bruno', species: 'Dog', breed: 'Labrador Retriever', age: '4 yrs', weight: '29 kg', emoji: '🐕', vaccinated: true, allergies: 'Chicken', medication: 'Joint supplement — 1 tablet with dinner', feeding: '2 cups, 8am & 6pm', vet: 'Dr. Perera, Colombo Pet Clinic', notes: 'Friendly, pulls on the lead when excited.' });
  const provider = await ds.getRepository(Provider).findOneByOrFail({ name: 'Happy Tails Retreat' });
  const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  const bookings = ds.getRepository(Booking);
  const common = { ownerId: guest.id, providerId: provider.id, petId: pet.id, service: 'Overnight boarding', consentAcceptedAt: new Date() };
  const live = await bookings.save({ ...common, fromDate: day(-1), toDate: day(4), status: 'checked_in', total: 17500 });
  await bookings.save({ ...common, fromDate: day(-60), toDate: day(-56), status: 'completed', total: 14000, paid: true, paidAt: new Date() });
  const at = (h: number, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); return d; };
  const logs: [string, string, Date][] = [
    ['Toilet', 'Morning toilet break, normal.', at(7, 45)], ['Feeding', 'Ate 2 cups of kibble — finished everything.', at(8, 5)],
    ['Walk', '35-minute walk in the garden and park. Very energetic.', at(9, 30)], ['Sleep', 'Napped for 2 hours in the shaded suite.', at(11)],
    ['Wellbeing', 'Playing well with the other dogs. Happy and relaxed.', at(13)],
  ].filter(([, , d]) => +(d as Date) <= Date.now()) as [string, string, Date][];
  await ds.getRepository(CareLog).save(logs.map(([type, text, occurredAt]) => ({ bookingId: live.id, loggedById: provider.userId, type: type as CareLog['type'], text, occurredAt })));
  const trainer = await ds.getRepository(Trainer).findOneByOrFail({ name: 'Pawfect Training Academy' });
  await ds.getRepository(TrainingBooking).save({ ownerId: guest.id, trainerId: trainer.id, petId: pet.id, programme: 'Obedience', mode: 'At centre', startDate: day(3), sessions: 6, total: 6 * trainer.pricePerSession, status: 'confirmed', notes: 'Pulls on the lead; wants better recall.' });
  await ds.getRepository(CareTask).save({ bookingId: live.id, type: 'Medication', title: 'Joint supplement', dueAt: new Date(Date.now() - 3 * 3600_000), alertedAt: new Date() });
}

import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, PrimaryGeneratedColumn, Unique } from 'typeorm';

export type ProviderType = 'Boarding' | 'Daycare' | 'Pet home' | 'Caregiver';
export type ProviderStatus = 'pending' | 'approved' | 'rejected' | 'inactive';
export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
/** A missing day or null means closed that day. */
export type OpeningHours = Partial<Record<DayKey, { open: string; close: string } | null>>;
export type Holiday = { date: string; label: string };
export const SOCIAL_KEYS = ['facebook', 'instagram', 'tiktok', 'website'] as const;
/** Public profile links; a missing key means none. */
export type SocialLinks = Partial<Record<(typeof SOCIAL_KEYS)[number], string>>;
export type PlaceKind = 'clinic' | 'shop';
export type BookingStatus = 'requested' | 'confirmed' | 'checked_in' | 'completed' | 'declined' | 'cancelled';
export type LogType = 'Feeding' | 'Medication' | 'Walk' | 'Sleep' | 'Toilet' | 'Wellbeing';
export type TrainerKind = 'individual' | 'company';
export type TrainingStatus = 'requested' | 'confirmed' | 'completed' | 'declined' | 'cancelled';
export const LOG_TYPES: LogType[] = ['Feeding', 'Medication', 'Walk', 'Sleep', 'Toilet', 'Wellbeing'];

/** Public details shared by every listing type (providers, trainers, clinics, shops). */
export abstract class ListingDetails {
  /** Up to 6 uploaded photo paths. */
  @Column('text', { array: true, default: '{}' }) photos: string[];
  @Column('text', { array: true, default: '{}' }) phones: string[];
  @Column({ default: '' }) address: string;
  @Column({ type: 'float', nullable: true }) lat: number | null;
  @Column({ type: 'float', nullable: true }) lng: number | null;
  @Column({ type: 'jsonb', default: {} }) openingHours: OpeningHours;
  @Column({ type: 'jsonb', default: [] }) holidays: Holiday[];
  @Column({ default: false }) appointmentRequired: boolean;
  @Column({ type: 'jsonb', default: {} }) socialLinks: SocialLinks;
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) email: string;
  @Column({ select: false }) passwordHash: string;
  @Column() name: string;
  @Column({ type: 'varchar', nullable: true }) phone: string | null;
  @Column({ default: 'owner' }) role: 'owner' | 'provider' | 'trainer' | 'business' | 'admin';
  @Column({ default: 'active' }) status: 'active' | 'suspended' | 'deleted';
  @Column({ type: 'timestamptz', nullable: true }) tosAcceptedAt: Date | null;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}

@Entity('pets')
export class Pet {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column() ownerId: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'ownerId' }) owner: User;
  @Column() name: string;
  @Column() species: string;
  @Column({ default: '' }) breed: string;
  @Column({ default: '' }) age: string;
  @Column({ default: '' }) weight: string;
  @Column({ default: '🐾' }) emoji: string;
  @Column({ default: false }) vaccinated: boolean;
  @Column({ default: '' }) allergies: string;
  @Column({ default: '' }) medication: string;
  @Column({ default: '' }) feeding: string;
  @Column({ default: '' }) vet: string;
  @Column({ type: 'text', default: '' }) notes: string;
  @Column({ type: 'varchar', nullable: true }) photoUrl: string | null;
}

@Entity('providers')
export class Provider extends ListingDetails {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) userId: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'userId' }) user: User;
  @Column() name: string;
  @Column({ default: 'Boarding' }) type: ProviderType;
  @Column({ default: '' }) city: string;
  @Column({ type: 'int', default: 0 }) price: number;
  @Column({ default: '🏡' }) emoji: string;
  @Column('text', { array: true, default: '{}' }) services: string[];
  @Column('text', { array: true, default: '{}' }) species: string[];
  @Column({ type: 'text', default: '' }) about: string;
  @Column({ type: 'text', default: '' }) cancellation: string;
  /** Default number of pets accepted per day; `Availability` rows override it per date. */
  @Column({ type: 'int', default: 5 }) capacity: number;
  @Column({ default: 'pending' }) status: ProviderStatus;
  @Column({ default: '' }) verificationDocs: string;
  @Column({ type: 'float', default: 0 }) rating: number;
  @Column({ type: 'int', default: 0 }) reviews: number;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}

@Entity('availability')
@Unique(['providerId', 'date'])
export class Availability {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() providerId: string;
  @ManyToOne(() => Provider, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'providerId' }) provider: Provider;
  @Column({ type: 'date' }) date: string;
  /** 0 blocks the date. */
  @Column({ type: 'int' }) capacity: number;
}

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column() ownerId: string;
  @ManyToOne(() => User) @JoinColumn({ name: 'ownerId' }) owner: User;
  @Index() @Column() providerId: string;
  @ManyToOne(() => Provider) @JoinColumn({ name: 'providerId' }) provider: Provider;
  @Column() petId: string;
  @ManyToOne(() => Pet) @JoinColumn({ name: 'petId' }) pet: Pet;
  @Column() service: string;
  @Column({ type: 'date' }) fromDate: string;
  @Column({ type: 'date' }) toDate: string;
  @Column({ default: 'requested' }) status: BookingStatus;
  @Column({ type: 'text', default: '' }) notes: string;
  @Column({ type: 'int' }) total: number;
  @Column({ default: false }) paid: boolean;
  @Column({ type: 'timestamptz', nullable: true }) paidAt: Date | null;
  @Column({ type: 'timestamptz' }) consentAcceptedAt: Date;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}

@Entity('care_logs')
@Unique(['bookingId', 'clientId'])
export class CareLog {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column() bookingId: string;
  @ManyToOne(() => Booking, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'bookingId' }) booking: Booking;
  @Column() loggedById: string;
  @Column() type: LogType;
  @Column({ type: 'text', default: '' }) text: string;
  @Column({ type: 'varchar', nullable: true }) photoUrl: string | null;
  /** When the care happened (client clock — may be earlier than createdAt for offline logging). */
  @Index() @Column({ type: 'timestamptz' }) occurredAt: Date;
  /** Client-generated id making offline sync idempotent. */
  @Column({ type: 'varchar', nullable: true }) clientId: string | null;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}

@Entity('care_tasks')
export class CareTask {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column() bookingId: string;
  @ManyToOne(() => Booking, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'bookingId' }) booking: Booking;
  @Column() type: LogType;
  @Column() title: string;
  @Index() @Column({ type: 'timestamptz' }) dueAt: Date;
  @Column({ type: 'varchar', nullable: true }) completedLogId: string | null;
  @Column({ type: 'timestamptz', nullable: true }) alertedAt: Date | null;
}

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column() bookingId: string;
  @ManyToOne(() => Booking, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'bookingId' }) booking: Booking;
  @Column() senderId: string;
  @ManyToOne(() => User) @JoinColumn({ name: 'senderId' }) sender: User;
  @Column({ type: 'text' }) text: string;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}

@Entity('incidents')
export class Incident {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column() bookingId: string;
  @ManyToOne(() => Booking, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'bookingId' }) booking: Booking;
  @Column() reportedById: string;
  @Column({ default: 'Low' }) severity: 'Low' | 'Medium' | 'High';
  @Column({ type: 'text' }) summary: string;
  @Column({ default: 'open' }) status: 'open' | 'resolved';
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column() userId: string;
  @Column() type: string;
  @Column() title: string;
  @Column({ type: 'text', default: '' }) body: string;
  @Column({ type: 'jsonb', default: {} }) data: Record<string, unknown>;
  @Column({ type: 'timestamptz', nullable: true }) readAt: Date | null;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}

@Entity('notification_preferences')
export class NotificationPreference {
  @PrimaryColumn() userId: string;
  @Column({ default: true }) email: boolean;
  @Column({ default: true }) webPush: boolean;
  /** SMS is reserved for time-sensitive alerts (missed task, pickup ready). */
  @Column({ default: false }) sms: boolean;
}

@Entity('push_subscriptions')
export class PushSubscription {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column() userId: string;
  @Column({ unique: true }) endpoint: string;
  @Column({ type: 'jsonb' }) keys: { p256dh: string; auth: string };
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}

@Entity('trainers')
export class Trainer extends ListingDetails {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) userId: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'userId' }) user: User;
  @Column() name: string;
  /** An individual trainer or a training company/centre. */
  @Column({ default: 'individual' }) kind: TrainerKind;
  @Column({ default: '' }) city: string;
  @Column({ default: '🎓' }) emoji: string;
  @Column({ type: 'text', default: '' }) about: string;
  /** e.g. Obedience, Puppy training, Behaviour correction, Agility. */
  @Column('text', { array: true, default: '{}' }) specialties: string[];
  @Column('text', { array: true, default: '{Dogs}' }) species: string[];
  /** Where sessions happen: At centre, At your home, Online. */
  @Column('text', { array: true, default: '{}' }) modes: string[];
  @Column({ type: 'int', default: 0 }) experienceYears: number;
  @Column({ type: 'text', default: '' }) certifications: string;
  @Column('text', { array: true, default: '{}' }) languages: string[];
  @Column({ type: 'int', default: 0 }) pricePerSession: number;
  @Column({ type: 'int', default: 60 }) sessionMinutes: number;
  @Column({ default: 'pending' }) status: ProviderStatus;
  @Column({ default: '' }) verificationDocs: string;
  @Column({ type: 'float', default: 0 }) rating: number;
  @Column({ type: 'int', default: 0 }) reviews: number;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}

@Entity('places')
export class Place extends ListingDetails {
  @PrimaryGeneratedColumn('uuid') id: string;
  /** Null for listings an admin added directly. */
  @Column({ type: 'varchar', nullable: true, unique: true }) userId: string | null;
  @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: true }) @JoinColumn({ name: 'userId' }) user: User | null;
  @Column() kind: PlaceKind;
  @Column() name: string;
  @Column({ default: '' }) city: string;
  @Column({ default: '🏥' }) emoji: string;
  @Column({ type: 'text', default: '' }) about: string;
  /** Services (clinic) or items (shop) on offer. */
  @Column('text', { array: true, default: '{}' }) offerings: string[];
  @Column({ default: 'pending' }) status: ProviderStatus;
  @Column({ default: '' }) verificationDocs: string;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}

@Entity('training_bookings')
export class TrainingBooking {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column() ownerId: string;
  @ManyToOne(() => User) @JoinColumn({ name: 'ownerId' }) owner: User;
  @Index() @Column() trainerId: string;
  @ManyToOne(() => Trainer) @JoinColumn({ name: 'trainerId' }) trainer: Trainer;
  @Column() petId: string;
  @ManyToOne(() => Pet) @JoinColumn({ name: 'petId' }) pet: Pet;
  @Column() programme: string;
  @Column() mode: string;
  @Column({ type: 'date' }) startDate: string;
  @Column({ type: 'int' }) sessions: number;
  @Column({ type: 'text', default: '' }) notes: string;
  @Column({ default: 'requested' }) status: TrainingStatus;
  @Column({ type: 'int' }) total: number;
  @Column({ default: false }) paid: boolean;
  @Column({ type: 'timestamptz', nullable: true }) paidAt: Date | null;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}

export const ALL_ENTITIES = [User, Pet, Provider, Trainer, Place, TrainingBooking, Availability, Booking, CareLog, CareTask, Message, Incident, Notification, NotificationPreference, PushSubscription];

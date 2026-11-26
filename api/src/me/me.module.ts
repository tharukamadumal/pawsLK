import { Controller, Delete, Get, Injectable, Module } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { CurrentUser } from '../common/auth';
import { Booking, Message, Notification, Pet, Place, Provider, Trainer, TrainingBooking, User } from '../entities';

/** Data export / deletion controls for the signed-in user. */
@Injectable()
export class MeService {
  constructor(private ds: DataSource) {}

  async export(user: User) {
    const m = this.ds.manager;
    const provider = await m.findOne(Provider, { where: { userId: user.id } });
    const trainer = await m.findOne(Trainer, { where: { userId: user.id } });
    const place = await m.findOne(Place, { where: { userId: user.id } });
    return {
      exportedAt: new Date().toISOString(),
      user,
      pets: await m.find(Pet, { where: { ownerId: user.id } }),
      provider,
      bookings: await m.find(Booking, { where: provider ? [{ ownerId: user.id }, { providerId: provider.id }] : { ownerId: user.id } }),
      trainer,
      place,
      trainingBookings: await m.find(TrainingBooking, { where: trainer ? [{ ownerId: user.id }, { trainerId: trainer.id }] : { ownerId: user.id } }),
      messages: await m.find(Message, { where: { senderId: user.id } }),
      notifications: await m.find(Notification, { where: { userId: user.id } }),
    };
  }

  /** Anonymises the account and removes personal pet data. Booking/care history is kept for the counterparty. */
  async deleteAccount(user: User) {
    await this.ds.transaction(async (m) => {
      await m.update(User, user.id, { email: `deleted-${user.id}@deleted.invalid`, name: 'Deleted user', phone: null, status: 'deleted' });
      await m.update(User, user.id, { passwordHash: '!' });
      await m.update(Provider, { userId: user.id }, { status: 'rejected' });
      await m.update(Trainer, { userId: user.id }, { status: 'rejected' });
      await m.update(Place, { userId: user.id }, { status: 'rejected' });
      // Pets referenced by bookings stay (scrubbed); the rest are removed.
      await m.query('DELETE FROM pets WHERE "ownerId" = $1 AND id NOT IN (SELECT "petId" FROM bookings) AND id NOT IN (SELECT "petId" FROM training_bookings)', [user.id]);
      await m.update(Pet, { ownerId: user.id }, { notes: '', allergies: '', medication: '', vet: '', photoUrl: null });
      await m.delete(Notification, { userId: user.id });
    });
  }
}

@ApiTags('me') @ApiBearerAuth()
@Controller('me')
export class MeController {
  constructor(private svc: MeService) {}
  @Get('export') export(@CurrentUser() u: User) { return this.svc.export(u); }
  @Delete() deleteAccount(@CurrentUser() u: User) { return this.svc.deleteAccount(u); }
}

@Module({ controllers: [MeController], providers: [MeService] })
export class MeModule {}

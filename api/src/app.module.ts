import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { CareModule } from './care/care.module';
import { ALL_ENTITIES } from './entities';
import { MeModule } from './me/me.module';
import { MessagesModule } from './messages/messages.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PlacesModule } from './places/places.module';
import { PetsModule } from './pets/pets.module';
import { ProvidersModule } from './providers/providers.module';
import { TrainersModule } from './trainers/trainers.module';
import { UploadsModule } from './uploads/uploads.module';

/** Makes every entity repository injectable app-wide. */
@Global()
@Module({ imports: [TypeOrmModule.forFeature(ALL_ENTITIES)], exports: [TypeOrmModule] })
class DbModule {}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        type: 'postgres' as const,
        url: c.getOrThrow('DATABASE_URL'),
        entities: ALL_ENTITIES,
        // Schema is auto-synced for local dev only; switch to migrations before production.
        synchronize: c.get('NODE_ENV') !== 'production',
      }),
    }),
    DbModule,
    NotificationsModule, AuthModule, MeModule, PetsModule, ProvidersModule, BookingsModule, CareModule, MessagesModule, TrainersModule, PlacesModule, UploadsModule, AdminModule,
  ],
})
export class AppModule {}

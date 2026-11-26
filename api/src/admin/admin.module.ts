import { BadRequestException, Body, ConflictException, Controller, Get, Injectable, Logger, Module, OnApplicationBootstrap, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Role, Roles } from '../common/auth';
import { Incident, Place, Provider, ProviderStatus, Trainer, User } from '../entities';
import { CreatePlaceDto } from '../places/places.service';
import { NotificationsService } from '../notifications/notifications.service';

/** Creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD on first start. */
@Injectable()
export class AdminBootstrap implements OnApplicationBootstrap {
  private log = new Logger('AdminBootstrap');
  constructor(@InjectRepository(User) private users: Repository<User>, private config: ConfigService) {}

  async onApplicationBootstrap() {
    const email = this.config.get<string>('ADMIN_EMAIL')?.toLowerCase();
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (!email || !password) return this.log.warn('ADMIN_EMAIL / ADMIN_PASSWORD not set; no admin created');
    if (await this.users.exists({ where: { email } })) return;
    await this.users.save(this.users.create({
      email, name: this.config.get('ADMIN_NAME') ?? 'Admin', role: 'admin', passwordHash: await bcrypt.hash(password, 10), tosAcceptedAt: new Date(),
    }));
    this.log.log(`Admin account created: ${email}`);
  }
}

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Provider) private providers: Repository<Provider>,
    @InjectRepository(Trainer) private trainers: Repository<Trainer>,
    @InjectRepository(Place) private places: Repository<Place>,
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(Incident) private incidents: Repository<Incident>,
    private notifications: NotificationsService,
  ) {}

  listProviders(status?: ProviderStatus) {
    return this.providers.find({ where: status ? { status } : {}, relations: { user: true }, order: { createdAt: 'DESC' } });
  }

  async reviewProvider(id: string, status: 'approved' | 'rejected') {
    const p = await this.providers.findOne({ where: { id } });
    if (!p) throw new NotFoundException('Provider not found');
    p.status = status;
    await this.providers.save(p);
    await this.notifications.notify(p.userId, `provider.${status}`, status === 'approved' ? 'Your listing is live' : 'Your listing was not approved',
      status === 'approved' ? 'Owners can now find and book you.' : 'Please check your verification documents and resubmit.');
    return p;
  }

  listTrainers(status?: ProviderStatus) {
    return this.trainers.find({ where: status ? { status } : {}, relations: { user: true }, order: { createdAt: 'DESC' } });
  }

  async reviewTrainer(id: string, status: 'approved' | 'rejected') {
    const t = await this.trainers.findOne({ where: { id } });
    if (!t) throw new NotFoundException('Trainer not found');
    t.status = status;
    await this.trainers.save(t);
    await this.notifications.notify(t.userId, `trainer.${status}`, status === 'approved' ? 'Your training profile is live' : 'Your training profile was not approved',
      status === 'approved' ? 'Owners can now find and book you.' : 'Please check your verification documents and resubmit.');
    return t;
  }

  listPlaces(status?: ProviderStatus) {
    return this.places.find({ where: status ? { status } : {}, relations: { user: true }, order: { createdAt: 'DESC' } });
  }

  async reviewPlace(id: string, status: 'approved' | 'rejected') {
    const p = await this.places.findOne({ where: { id } });
    if (!p) throw new NotFoundException('Place not found');
    p.status = status;
    await this.places.save(p);
    if (p.userId) {
      await this.notifications.notify(p.userId, `place.${status}`, status === 'approved' ? 'Your listing is live' : 'Your listing was not approved',
        status === 'approved' ? 'People can now find your clinic or shop.' : 'Please check your details and resubmit.');
    }
    return p;
  }

  /** Adds a clinic or shop directly (no owner account); it is listed immediately. */
  createPlace(dto: CreatePlaceDto) {
    return this.places.save(this.places.create({ ...dto, userId: null, status: 'approved' }));
  }

  /** Temporarily hides an approved listing, or brings an inactive one back. */
  async setListingActive(kind: 'provider' | 'trainer' | 'place', id: string, active: boolean) {
    const repo = ({ provider: this.providers, trainer: this.trainers, place: this.places } as Record<string, Repository<Provider | Trainer | Place>>)[kind];
    const item = await repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Listing not found');
    const [from, to] = active ? (['inactive', 'approved'] as const) : (['approved', 'inactive'] as const);
    if (item.status !== from) throw new ConflictException(`Only ${from} listings can be ${active ? 'reactivated' : 'deactivated'}`);
    item.status = to;
    await repo.save(item);
    if (item.userId) {
      await this.notifications.notify(item.userId, `${kind}.${to}`, active ? 'Your listing is active again' : 'Your listing was deactivated',
        active ? 'It is visible in search again.' : 'It is hidden from search until an admin reactivates it.');
    }
    return item;
  }

  async setUserStatus(id: string, status: 'active' | 'suspended') {
    const u = await this.users.findOne({ where: { id } });
    if (!u) throw new NotFoundException('User not found');
    if (u.role === 'admin') throw new ConflictException('Admin accounts cannot be suspended here');
    if (u.status === 'deleted') throw new ConflictException('Account is deleted');
    u.status = status;
    return this.users.save(u);
  }

  listUsers() { return this.users.find({ order: { createdAt: 'DESC' }, take: 200 }); }

  listIncidents(status?: Incident['status']) {
    return this.incidents.find({ where: status ? { status } : {}, relations: { booking: { provider: true } }, order: { createdAt: 'DESC' } });
  }

  async resolveIncident(id: string) {
    const i = await this.incidents.findOne({ where: { id } });
    if (!i) throw new NotFoundException('Incident not found');
    i.status = 'resolved';
    return this.incidents.save(i);
  }
}

@ApiTags('admin') @ApiBearerAuth() @Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private svc: AdminService) {}
  @Get('providers') providers(@Query('status') status?: ProviderStatus) { return this.svc.listProviders(status); }
  @Patch('providers/:id/approve') approve(@Param('id', ParseUUIDPipe) id: string) { return this.svc.reviewProvider(id, 'approved'); }
  @Patch('providers/:id/reject') reject(@Param('id', ParseUUIDPipe) id: string) { return this.svc.reviewProvider(id, 'rejected'); }
  @Get('trainers') trainers(@Query('status') status?: ProviderStatus) { return this.svc.listTrainers(status); }
  @Patch('trainers/:id/approve') approveTrainer(@Param('id', ParseUUIDPipe) id: string) { return this.svc.reviewTrainer(id, 'approved'); }
  @Patch('trainers/:id/reject') rejectTrainer(@Param('id', ParseUUIDPipe) id: string) { return this.svc.reviewTrainer(id, 'rejected'); }
  @Get('places') places(@Query('status') status?: ProviderStatus) { return this.svc.listPlaces(status); }
  @Post('places') createPlace(@Body() dto: CreatePlaceDto) { return this.svc.createPlace(dto); }
  @Patch('places/:id/approve') approvePlace(@Param('id', ParseUUIDPipe) id: string) { return this.svc.reviewPlace(id, 'approved'); }
  @Patch('places/:id/reject') rejectPlace(@Param('id', ParseUUIDPipe) id: string) { return this.svc.reviewPlace(id, 'rejected'); }

  /** Hide/restore any listing: kind is provider | trainer | place. */
  @Patch('listings/:kind/:id/:action')
  listingActive(@Param('kind') kind: string, @Param('id', ParseUUIDPipe) id: string, @Param('action') action: string) {
    if (!['provider', 'trainer', 'place'].includes(kind) || !['deactivate', 'activate'].includes(action)) throw new BadRequestException('Unknown listing action');
    return this.svc.setListingActive(kind as 'provider' | 'trainer' | 'place', id, action === 'activate');
  }
  @Get('users') users() { return this.svc.listUsers(); }
  @Patch('users/:id/suspend') suspend(@Param('id', ParseUUIDPipe) id: string) { return this.svc.setUserStatus(id, 'suspended'); }
  @Patch('users/:id/reactivate') reactivate(@Param('id', ParseUUIDPipe) id: string) { return this.svc.setUserStatus(id, 'active'); }
  @Get('incidents') incidents(@Query('status') status?: Incident['status']) { return this.svc.listIncidents(status); }
  @Patch('incidents/:id/resolve') resolve(@Param('id', ParseUUIDPipe) id: string) { return this.svc.resolveIncident(id); }
}

@Module({ controllers: [AdminController], providers: [AdminService, AdminBootstrap] })
export class AdminModule {}

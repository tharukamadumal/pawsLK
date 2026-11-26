import { BadRequestException, ConflictException, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { DataSource, Repository } from 'typeorm';
import { PlaceKind, Place, Provider, Trainer, TrainerKind, User } from '../entities';

export class RegisterDto {
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
  @IsString() @MinLength(1) name: string;
  @IsOptional() @IsString() phone?: string;
  @IsIn(['owner', 'provider', 'trainer', 'business']) role: 'owner' | 'provider' | 'trainer' | 'business';
  @IsBoolean() acceptTos: boolean;
  /** Provider accounts: listing name, type and city seed the (pending) listing. */
  @IsOptional() @IsString() businessName?: string;
  @IsOptional() @IsIn(['Boarding', 'Daycare', 'Pet home', 'Caregiver']) providerType?: Provider['type'];
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() verificationDocs?: string;
  /** Trainer accounts: an individual trainer or a training company. */
  @IsOptional() @IsIn(['individual', 'company']) trainerKind?: TrainerKind;
  /** Business accounts: a clinic or a pet shop. */
  @IsOptional() @IsIn(['clinic', 'shop']) placeKind?: PlaceKind;
}
export class LoginDto {
  @IsEmail() email: string;
  @IsString() password: string;
}

@Injectable()
export class AuthService {
  constructor(private jwt: JwtService, private ds: DataSource, @InjectRepository(User) private users: Repository<User>, private config: ConfigService) {}

  async register(dto: RegisterDto) {
    if (!dto.acceptTos) throw new BadRequestException('You must accept the Terms of Service');
    const email = dto.email.toLowerCase();
    if (await this.users.exists({ where: { email } })) throw new ConflictException('Email already registered');

    const user = await this.ds.transaction(async (m) => {
      const u = await m.save(User, m.create(User, {
        email, name: dto.name, phone: dto.phone ?? null, role: dto.role,
        passwordHash: await bcrypt.hash(dto.password, 10), tosAcceptedAt: new Date(),
      }));
      if (dto.role === 'provider') {
        await m.save(Provider, m.create(Provider, {
          userId: u.id, name: dto.businessName ?? dto.name, type: dto.providerType ?? 'Boarding',
          city: dto.city ?? '', verificationDocs: dto.verificationDocs ?? '',
        }));
      }
      if (dto.role === 'trainer') {
        await m.save(Trainer, m.create(Trainer, {
          userId: u.id, name: dto.businessName ?? dto.name, kind: dto.trainerKind ?? 'individual',
          city: dto.city ?? '', verificationDocs: dto.verificationDocs ?? '',
        }));
      }
      if (dto.role === 'business') {
        await m.save(Place, m.create(Place, {
          userId: u.id, name: dto.businessName ?? dto.name, kind: dto.placeKind ?? 'clinic', emoji: dto.placeKind === 'shop' ? '🛍️' : '🏥',
          city: dto.city ?? '', verificationDocs: dto.verificationDocs ?? '',
        }));
      }
      return u;
    });
    return this.session(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.findOne({ where: { email: dto.email.toLowerCase() }, select: { id: true, passwordHash: true } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException('Invalid credentials');
    const full = await this.users.findOneOrFail({ where: { id: user.id } });
    if (full.status !== 'active') throw new UnauthorizedException('Account is not active');
    return this.session(full);
  }

  /** Read-only session on the seeded demo owner account. */
  async guest() {
    const user = await this.users.findOne({ where: { email: this.config.get('GUEST_EMAIL') ?? 'guest@pawslk.test', status: 'active' } });
    if (!user) throw new ServiceUnavailableException('Guest mode is not set up');
    const accessToken = await this.jwt.signAsync({ sub: user.id, role: 'owner', guest: true }, { expiresIn: '2h' });
    return { accessToken, user: { id: user.id, email: user.email, name: user.name, role: 'guest' as const } };
  }

  private async session(user: User) {
    return { accessToken: await this.jwt.signAsync({ sub: user.id, role: user.role }), user: { id: user.id, email: user.email, name: user.name, role: user.role } };
  }
}

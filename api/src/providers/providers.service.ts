import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsDateString, IsIn, IsInt, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';
import { Between, FindOptionsWhere, ILike, LessThanOrEqual, Repository } from 'typeorm';
import { occupiedDates, toDay } from '../common/dates';
import { ListingDetailsDto } from '../common/listing.dto';
import { Availability, Booking, Provider } from '../entities';

export class SearchDto {
  @IsOptional() @IsString() q?: string;
  @IsOptional() @IsIn(['Boarding', 'Daycare', 'Pet home', 'Caregiver']) type?: Provider['type'];
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() species?: string;
  @IsOptional() @Type(() => Number) @IsInt() maxPrice?: number;
}
export class UpdateListingDto extends ListingDetailsDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsIn(['Boarding', 'Daycare', 'Pet home', 'Caregiver']) type?: Provider['type'];
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsInt() @Min(0) price?: number;
  @IsOptional() @IsString() emoji?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) services?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) species?: string[];
  @IsOptional() @IsString() about?: string;
  /** Provider-configured cancellation policy, shown to owners before they book. */
  @IsOptional() @IsString() cancellation?: string;
  @IsOptional() @IsInt() @Min(1) @Max(500) capacity?: number;
  @IsOptional() @IsString() verificationDocs?: string;
}
class AvailabilityEntry {
  @IsDateString({ strict: true }) date: string;
  @IsInt() @Min(0) capacity: number;
}
export class SetAvailabilityDto {
  @IsArray() @ArrayMaxSize(366) @ValidateNested({ each: true }) @Type(() => AvailabilityEntry) dates: AvailabilityEntry[];
}

@Injectable()
export class ProvidersService {
  constructor(
    @InjectRepository(Provider) private providers: Repository<Provider>,
    @InjectRepository(Availability) private availability: Repository<Availability>,
    @InjectRepository(Booking) private bookings: Repository<Booking>,
  ) {}

  search(f: SearchDto) {
    const where: FindOptionsWhere<Provider> = { status: 'approved' };
    if (f.type) where.type = f.type;
    if (f.city) where.city = ILike(`%${f.city}%`);
    if (f.maxPrice) where.price = LessThanOrEqual(f.maxPrice);
    const like = ILike(`%${f.q}%`);
    const base = f.q ? [{ ...where, name: like }, { ...where, city: like }, { ...where, about: like }] : where;
    return this.providers.find({ where: base, order: { rating: 'DESC' } }).then((rows) =>
      f.species ? rows.filter((p) => p.species.some((s) => s.toLowerCase() === f.species!.toLowerCase())) : rows);
  }

  async getPublic(id: string) {
    const p = await this.providers.findOne({ where: { id, status: 'approved' } });
    if (!p) throw new NotFoundException('Provider not found');
    return p;
  }

  async mine(userId: string) {
    const p = await this.providers.findOne({ where: { userId } });
    if (!p) throw new ForbiddenException('No provider profile');
    return p;
  }

  async updateMine(userId: string, dto: UpdateListingDto) {
    return this.providers.save(Object.assign(await this.mine(userId), dto));
  }

  /** Remaining capacity per date in [from, to] for an approved provider. */
  async remaining(providerId: string, from: string, to: string) {
    const p = await this.providers.findOneByOrFail({ id: providerId });
    const overrides = await this.availability.find({ where: { providerId, date: Between(from, to) } });
    const taken = await this.bookings.createQueryBuilder('b')
      .where('b."providerId" = :providerId AND b.status IN (:...st) AND b."fromDate" <= :to AND b."toDate" >= :from', { providerId, st: ['confirmed', 'checked_in'], from, to })
      .getMany();
    const used = new Map<string, number>();
    for (const b of taken) for (const d of occupiedDates(b.fromDate, b.toDate)) used.set(d, (used.get(d) ?? 0) + 1);
    const cap = new Map(overrides.map((o) => [o.date, o.capacity]));
    const out: { date: string; capacity: number; booked: number; available: number }[] = [];
    for (let t = +new Date(from); t <= +new Date(to); t += 864e5) {
      const date = toDay(new Date(t));
      const capacity = cap.get(date) ?? p.capacity;
      const booked = used.get(date) ?? 0;
      out.push({ date, capacity, booked, available: Math.max(0, capacity - booked) });
    }
    return out;
  }

  async publicAvailability(id: string, from: string, to: string) {
    if (!from || !to || to < from) throw new BadRequestException('from and to (YYYY-MM-DD) are required');
    if ((+new Date(to) - +new Date(from)) / 864e5 > 366) throw new BadRequestException('Range too large');
    await this.getPublic(id);
    return this.remaining(id, from, to);
  }

  /** The provider's own calendar, available even before approval. */
  async mineAvailability(userId: string, from: string, to: string) {
    if (!from || !to || to < from) throw new BadRequestException('from and to (YYYY-MM-DD) are required');
    return this.remaining((await this.mine(userId)).id, from, to);
  }

  async setAvailability(userId: string, dto: SetAvailabilityDto) {
    const p = await this.mine(userId);
    await this.availability.upsert(dto.dates.map((d) => ({ providerId: p.id, date: d.date, capacity: d.capacity })), ['providerId', 'date']);
    return { updated: dto.dates.length };
  }
}

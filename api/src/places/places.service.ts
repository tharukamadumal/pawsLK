import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsArray, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { ListingDetailsDto } from '../common/listing.dto';
import { Place, PlaceKind } from '../entities';

export class PlaceSearchDto {
  @IsOptional() @IsString() q?: string;
  @IsOptional() @IsIn(['clinic', 'shop']) kind?: PlaceKind;
  @IsOptional() @IsString() city?: string;
  /** Matches part of a service/item name, e.g. "vaccin" or "dog food". */
  @IsOptional() @IsString() offering?: string;
  /** Show only places that need (or don't need) an appointment. */
  @IsOptional() @IsIn(['required', 'walk-in']) appointment?: 'required' | 'walk-in';
}

export class UpdatePlaceDto extends ListingDetailsDto {
  @IsOptional() @IsString() @MinLength(1) name?: string;
  @IsOptional() @IsIn(['clinic', 'shop']) kind?: PlaceKind;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() emoji?: string;
  @IsOptional() @IsString() about?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) offerings?: string[];
  @IsOptional() @IsString() verificationDocs?: string;
}

/** Admin-created listing: name and kind are required. */
export class CreatePlaceDto extends UpdatePlaceDto {
  @IsString() @MinLength(1) declare name: string;
  @IsIn(['clinic', 'shop']) declare kind: PlaceKind;
}

@Injectable()
export class PlacesService {
  constructor(@InjectRepository(Place) private places: Repository<Place>) {}

  async search(f: PlaceSearchDto) {
    const where: FindOptionsWhere<Place> = { status: 'approved' };
    if (f.kind) where.kind = f.kind;
    if (f.city) where.city = ILike(`%${f.city}%`);
    if (f.appointment) where.appointmentRequired = f.appointment === 'required';
    const like = ILike(`%${f.q}%`);
    const base = f.q ? [{ ...where, name: like }, { ...where, city: like }, { ...where, about: like }] : where;
    const rows = await this.places.find({ where: base, order: { name: 'ASC' } });
    const needle = f.offering?.toLowerCase();
    return needle ? rows.filter((p) => p.offerings.some((o) => o.toLowerCase().includes(needle))) : rows;
  }

  async getPublic(id: string) {
    const p = await this.places.findOne({ where: { id, status: 'approved' } });
    if (!p) throw new NotFoundException('Place not found');
    return p;
  }

  async mine(userId: string) {
    const p = await this.places.findOne({ where: { userId } });
    if (!p) throw new ForbiddenException('No clinic or shop profile');
    return p;
  }

  async updateMine(userId: string, dto: UpdatePlaceDto) {
    return this.places.save(Object.assign(await this.mine(userId), dto));
  }

  /** Admin adds a listing directly; it goes live immediately and has no owner account. */
  create(dto: CreatePlaceDto) {
    return this.places.save(this.places.create({ ...dto, userId: null, status: 'approved' }));
  }
}

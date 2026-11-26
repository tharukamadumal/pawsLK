import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { FindOptionsWhere, ILike, LessThanOrEqual, Repository } from 'typeorm';
import { ListingDetailsDto } from '../common/listing.dto';
import { Trainer, TrainerKind } from '../entities';

export class TrainerSearchDto {
  @IsOptional() @IsString() q?: string;
  @IsOptional() @IsIn(['individual', 'company']) kind?: TrainerKind;
  @IsOptional() @IsString() specialty?: string;
  @IsOptional() @IsString() mode?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() species?: string;
  @IsOptional() @Type(() => Number) @IsInt() maxPrice?: number;
}

export class UpdateTrainerDto extends ListingDetailsDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsIn(['individual', 'company']) kind?: TrainerKind;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() emoji?: string;
  @IsOptional() @IsString() about?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) specialties?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) species?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) modes?: string[];
  @IsOptional() @IsInt() @Min(0) @Max(80) experienceYears?: number;
  @IsOptional() @IsString() certifications?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) languages?: string[];
  @IsOptional() @IsInt() @Min(0) pricePerSession?: number;
  @IsOptional() @IsInt() @Min(15) @Max(480) sessionMinutes?: number;
  @IsOptional() @IsString() verificationDocs?: string;
}

const has = (list: string[], v: string) => list.some((x) => x.toLowerCase() === v.toLowerCase());

@Injectable()
export class TrainersService {
  constructor(@InjectRepository(Trainer) private trainers: Repository<Trainer>) {}

  async search(f: TrainerSearchDto) {
    const where: FindOptionsWhere<Trainer> = { status: 'approved' };
    if (f.kind) where.kind = f.kind;
    if (f.city) where.city = ILike(`%${f.city}%`);
    if (f.maxPrice) where.pricePerSession = LessThanOrEqual(f.maxPrice);
    const like = ILike(`%${f.q}%`);
    const base = f.q ? [{ ...where, name: like }, { ...where, city: like }, { ...where, about: like }] : where;
    const rows = await this.trainers.find({ where: base, order: { rating: 'DESC' } });
    // Array columns are filtered here (case-insensitive).
    return rows.filter((t) => (!f.specialty || has(t.specialties, f.specialty)) && (!f.mode || has(t.modes, f.mode)) && (!f.species || has(t.species, f.species)));
  }

  async getPublic(id: string) {
    const t = await this.trainers.findOne({ where: { id, status: 'approved' } });
    if (!t) throw new NotFoundException('Trainer not found');
    return t;
  }

  async mine(userId: string) {
    const t = await this.trainers.findOne({ where: { userId } });
    if (!t) throw new ForbiddenException('No trainer profile');
    return t;
  }

  async updateMine(userId: string, dto: UpdateTrainerDto) {
    return this.trainers.save(Object.assign(await this.mine(userId), dto));
  }
}

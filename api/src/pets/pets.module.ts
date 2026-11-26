import { Body, ConflictException, Controller, Delete, Get, Injectable, NotFoundException, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, PartialType } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Module } from '@nestjs/common';
import { IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';
import { Repository } from 'typeorm';
import { CurrentUser, Role, Roles } from '../common/auth';
import { Pet, User } from '../entities';

export class PetDto {
  @IsString() @MinLength(1) name: string;
  @IsString() species: string;
  @IsOptional() @IsString() breed?: string;
  @IsOptional() @IsString() age?: string;
  @IsOptional() @IsString() weight?: string;
  @IsOptional() @IsString() emoji?: string;
  @IsOptional() @IsBoolean() vaccinated?: boolean;
  @IsOptional() @IsString() allergies?: string;
  @IsOptional() @IsString() medication?: string;
  @IsOptional() @IsString() feeding?: string;
  @IsOptional() @IsString() vet?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() photoUrl?: string;
}
class UpdatePetDto extends PartialType(PetDto) {}

@Injectable()
export class PetsService {
  constructor(@InjectRepository(Pet) private pets: Repository<Pet>) {}
  list(ownerId: string) { return this.pets.find({ where: { ownerId }, order: { name: 'ASC' } }); }
  create(ownerId: string, dto: PetDto) { return this.pets.save(this.pets.create({ ...dto, ownerId })); }
  async get(ownerId: string, id: string) {
    const pet = await this.pets.findOne({ where: { id, ownerId } });
    if (!pet) throw new NotFoundException('Pet not found');
    return pet;
  }
  async update(ownerId: string, id: string, dto: UpdatePetDto) { return this.pets.save(Object.assign(await this.get(ownerId, id), dto)); }
  async remove(ownerId: string, id: string) {
    const pet = await this.get(ownerId, id);
    try { await this.pets.remove(pet); } catch { throw new ConflictException('Pet is part of a booking and cannot be deleted'); }
  }
}

@ApiTags('pets') @ApiBearerAuth() @Roles(Role.OWNER)
@Controller('pets')
export class PetsController {
  constructor(private svc: PetsService) {}
  @Get() list(@CurrentUser() u: User) { return this.svc.list(u.id); }
  @Post() create(@CurrentUser() u: User, @Body() dto: PetDto) { return this.svc.create(u.id, dto); }
  @Get(':id') get(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string) { return this.svc.get(u.id, id); }
  @Patch(':id') update(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePetDto) { return this.svc.update(u.id, id, dto); }
  @Delete(':id') remove(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string) { return this.svc.remove(u.id, id); }
}

@Module({ controllers: [PetsController], providers: [PetsService] })
export class PetsModule {}

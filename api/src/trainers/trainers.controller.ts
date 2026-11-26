import { Body, Controller, Get, Param, ParseUUIDPipe, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Public, Role, Roles } from '../common/auth';
import { User } from '../entities';
import { TrainerSearchDto, TrainersService, UpdateTrainerDto } from './trainers.service';

// Private fields stay out of public responses.
const publicView = ({ verificationDocs, userId, ...rest }: Record<string, any>) => rest;

@ApiTags('trainers')
@Controller()
export class TrainersController {
  constructor(private svc: TrainersService) {}

  @Public() @Get('trainers')
  async search(@Query() q: TrainerSearchDto) { return (await this.svc.search(q)).map(publicView); }

  @Public() @Get('trainers/:id')
  async get(@Param('id', ParseUUIDPipe) id: string) { return publicView(await this.svc.getPublic(id)); }

  @ApiBearerAuth() @Roles(Role.TRAINER) @Get('trainer/me')
  mine(@CurrentUser() u: User) { return this.svc.mine(u.id); }

  @ApiBearerAuth() @Roles(Role.TRAINER) @Put('trainer/me')
  update(@CurrentUser() u: User, @Body() dto: UpdateTrainerDto) { return this.svc.updateMine(u.id, dto); }
}

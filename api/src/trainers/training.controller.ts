import { BadRequestException, Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Role, Roles } from '../common/auth';
import { TrainingStatus, User } from '../entities';
import { CreateTrainingDto, TrainingPaymentDto, TrainingService, isTrainingAction } from './training.service';

@ApiTags('training') @ApiBearerAuth()
@Controller('training-bookings')
export class TrainingController {
  constructor(private svc: TrainingService) {}

  @Roles(Role.OWNER) @Post() create(@CurrentUser() u: User, @Body() dto: CreateTrainingDto) { return this.svc.create(u, dto); }
  @Get() list(@CurrentUser() u: User, @Query('status') status?: TrainingStatus) { return this.svc.list(u, status); }
  @Get(':id') get(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string) { return this.svc.getFor(u, id); }

  @Roles(Role.TRAINER) @Post(':id/payment')
  setPaid(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Body() b: TrainingPaymentDto) { return this.svc.setPaid(u, id, b.paid); }

  /** action: confirm | decline | complete | cancel */
  @Patch(':id/:action')
  transition(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Param('action') action: string) {
    if (!isTrainingAction(action)) throw new BadRequestException('Unknown action');
    return this.svc.transition(u, id, action);
  }
}

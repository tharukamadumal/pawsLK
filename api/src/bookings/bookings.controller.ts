import { BadRequestException, Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Role, Roles } from '../common/auth';
import { BookingStatus, User } from '../entities';
import { BookingsService, CreateBookingDto, IncidentDto, PaymentDto, isAction } from './bookings.service';

@ApiTags('bookings') @ApiBearerAuth()
@Controller('bookings')
export class BookingsController {
  constructor(private svc: BookingsService) {}

  @Roles(Role.OWNER) @Post() create(@CurrentUser() u: User, @Body() dto: CreateBookingDto) { return this.svc.create(u, dto); }
  @Get() list(@CurrentUser() u: User, @Query('status') status?: BookingStatus) { return this.svc.list(u, status); }
  @Get(':id') get(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string) { return this.svc.getFor(u, id); }

  /** action: confirm | decline | check-in | complete | cancel */
  @Patch(':id/:action')
  transition(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Param('action') action: string) {
    if (!isAction(action)) throw new BadRequestException('Unknown action');
    return this.svc.transition(u, id, action);
  }

  @Roles(Role.PROVIDER) @Post(':id/payment') setPaid(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Body() b: PaymentDto) { return this.svc.setPaid(u, id, b.paid); }
  @Get(':id/pet') pet(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string) { return this.svc.sharedPet(u, id); }
  @Post(':id/incidents') report(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Body() b: IncidentDto) { return this.svc.reportIncident(u, id, b); }
  @Get(':id/incidents') incidents(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string) { return this.svc.listIncidents(u, id); }
}

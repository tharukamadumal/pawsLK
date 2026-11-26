import { Body, Controller, Get, Param, ParseUUIDPipe, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Public, Role, Roles } from '../common/auth';
import { User } from '../entities';
import { ProvidersService, SearchDto, SetAvailabilityDto, UpdateListingDto } from './providers.service';

const publicView = ({ verificationDocs, userId, ...rest }: Record<string, any>) => rest;

@ApiTags('providers')
@Controller()
export class ProvidersController {
  constructor(private svc: ProvidersService) {}

  @Public() @Get('providers')
  async search(@Query() q: SearchDto) { return (await this.svc.search(q)).map(publicView); }

  @Public() @Get('providers/:id')
  async get(@Param('id', ParseUUIDPipe) id: string) { return publicView(await this.svc.getPublic(id)); }

  @Public() @Get('providers/:id/availability')
  availability(@Param('id', ParseUUIDPipe) id: string, @Query('from') from: string, @Query('to') to: string) { return this.svc.publicAvailability(id, from, to); }

  @ApiBearerAuth() @Roles(Role.PROVIDER) @Get('provider/me')
  mine(@CurrentUser() u: User) { return this.svc.mine(u.id); }

  @ApiBearerAuth() @Roles(Role.PROVIDER) @Put('provider/me')
  update(@CurrentUser() u: User, @Body() dto: UpdateListingDto) { return this.svc.updateMine(u.id, dto); }

  @ApiBearerAuth() @Roles(Role.PROVIDER) @Get('provider/me/availability')
  mineAvailability(@CurrentUser() u: User, @Query('from') from: string, @Query('to') to: string) { return this.svc.mineAvailability(u.id, from, to); }

  @ApiBearerAuth() @Roles(Role.PROVIDER) @Put('provider/me/availability')
  setAvailability(@CurrentUser() u: User, @Body() dto: SetAvailabilityDto) { return this.svc.setAvailability(u.id, dto); }
}

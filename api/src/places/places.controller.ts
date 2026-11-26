import { Body, Controller, Get, Param, ParseUUIDPipe, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Public, Role, Roles } from '../common/auth';
import { User } from '../entities';
import { PlaceSearchDto, PlacesService, UpdatePlaceDto } from './places.service';

// Private fields stay out of public responses.
const publicView = ({ verificationDocs, userId, ...rest }: Record<string, any>) => rest;

@ApiTags('places')
@Controller()
export class PlacesController {
  constructor(private svc: PlacesService) {}

  @Public() @Get('places')
  async search(@Query() q: PlaceSearchDto) { return (await this.svc.search(q)).map(publicView); }

  @Public() @Get('places/:id')
  async get(@Param('id', ParseUUIDPipe) id: string) { return publicView(await this.svc.getPublic(id)); }

  @ApiBearerAuth() @Roles(Role.BUSINESS) @Get('place/me')
  mine(@CurrentUser() u: User) { return this.svc.mine(u.id); }

  @ApiBearerAuth() @Roles(Role.BUSINESS) @Put('place/me')
  update(@CurrentUser() u: User, @Body() dto: UpdatePlaceDto) { return this.svc.updateMine(u.id, dto); }
}

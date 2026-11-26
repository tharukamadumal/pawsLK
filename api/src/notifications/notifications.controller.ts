import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsObject, IsOptional, IsString } from 'class-validator';
import { CurrentUser } from '../common/auth';
import { User } from '../entities';
import { NotificationsService } from './notifications.service';

class PrefsDto {
  @IsOptional() @IsBoolean() email?: boolean;
  @IsOptional() @IsBoolean() webPush?: boolean;
  @IsOptional() @IsBoolean() sms?: boolean;
}
class SubscriptionDto {
  @IsString() endpoint: string;
  @IsObject() keys: { p256dh: string; auth: string };
}

@ApiTags('notifications') @ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private svc: NotificationsService) {}

  @Get() list(@CurrentUser() u: User, @Query('unread') unread?: string) { return this.svc.list(u.id, unread === 'true'); }
  @Post('read-all') readAll(@CurrentUser() u: User) { return this.svc.markAllRead(u.id); }
  @Get('preferences') prefs(@CurrentUser() u: User) { return this.svc.getPreferences(u.id); }
  @Put('preferences') setPrefs(@CurrentUser() u: User, @Body() b: PrefsDto) { return this.svc.setPreferences(u.id, b); }
  @Post('push-subscriptions') subscribe(@CurrentUser() u: User, @Body() b: SubscriptionDto) { return this.svc.addSubscription(u.id, b.endpoint, b.keys); }
  @Delete('push-subscriptions') unsubscribe(@CurrentUser() u: User, @Body() b: { endpoint: string }) { return this.svc.removeSubscription(u.id, b.endpoint); }
  @Patch(':id/read') read(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string) { return this.svc.markRead(u.id, id); }
}

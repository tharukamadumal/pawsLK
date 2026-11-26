import { Body, Controller, Get, Injectable, Module, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { Repository } from 'typeorm';
import { BookingsModule } from '../bookings/bookings.module';
import { BookingsService } from '../bookings/bookings.service';
import { CurrentUser } from '../common/auth';
import { Message, User } from '../entities';
import { NotificationsService } from '../notifications/notifications.service';

class MessageDto { @IsString() @MinLength(1) @MaxLength(4000) text: string }

@Injectable()
export class MessagesService {
  constructor(@InjectRepository(Message) private messages: Repository<Message>, private bookings: BookingsService, private notifications: NotificationsService) {}

  async list(user: User, bookingId: string) {
    await this.bookings.getFor(user, bookingId);
    return this.messages.find({ where: { bookingId }, order: { createdAt: 'ASC' }, select: { id: true, senderId: true, text: true, createdAt: true } });
  }

  async send(user: User, bookingId: string, text: string) {
    const b = await this.bookings.getFor(user, bookingId);
    const msg = await this.messages.save(this.messages.create({ bookingId, senderId: user.id, text }));
    const to = b.ownerId === user.id ? b.provider.userId : b.ownerId;
    await this.notifications.notify(to, 'message.received', `New message from ${user.name}`, text.slice(0, 140), { data: { bookingId } });
    return msg;
  }
}

@ApiTags('messages') @ApiBearerAuth()
@Controller('bookings/:id/messages')
export class MessagesController {
  constructor(private svc: MessagesService) {}
  @Get() list(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string) { return this.svc.list(u, id); }
  @Post() send(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Body() b: MessageDto) { return this.svc.send(u, id, b.text); }
}

@Module({ imports: [BookingsModule], controllers: [MessagesController], providers: [MessagesService] })
export class MessagesModule {}

import { Body, Controller, Get, Module, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BookingsModule } from '../bookings/bookings.module';
import { CurrentUser, Role, Roles } from '../common/auth';
import { User } from '../entities';
import { CareService, CreateLogDto, CreateTaskDto, SyncLogsDto } from './care.service';

@ApiTags('care') @ApiBearerAuth()
@Controller('bookings/:id')
export class CareController {
  constructor(private svc: CareService) {}

  @Roles(Role.PROVIDER) @Post('logs')
  async add(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateLogDto) { return (await this.svc.addLog(u, id, dto)).log; }

  @Roles(Role.PROVIDER) @Post('logs/sync')
  sync(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Body() dto: SyncLogsDto) { return this.svc.syncLogs(u, id, dto); }

  @Get('logs') logs(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Query('date') date?: string) { return this.svc.listLogs(u, id, date); }
  @Get('summary') summary(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Query('date') date?: string) { return this.svc.summary(u, id, date); }

  @Roles(Role.PROVIDER) @Post('tasks') task(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateTaskDto) { return this.svc.createTask(u, id, dto); }
  @Get('tasks') tasks(@CurrentUser() u: User, @Param('id', ParseUUIDPipe) id: string, @Query('date') date?: string) { return this.svc.listTasks(u, id, date); }
}

@Module({ imports: [BookingsModule], controllers: [CareController], providers: [CareService] })
export class CareModule {}

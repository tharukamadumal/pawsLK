import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Public } from '../common/auth';
import { User } from '../entities';
import { AuthService, LoginDto, RegisterDto } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}
  @Public() @Post('register') register(@Body() dto: RegisterDto) { return this.auth.register(dto); }
  @Public() @Post('login') login(@Body() dto: LoginDto) { return this.auth.login(dto); }
  @Public() @Post('guest') guest() { return this.auth.guest(); }
  @ApiBearerAuth() @Get('me') me(@CurrentUser() u: User, @Req() req: { guest?: boolean }) { return { ...u, role: req.guest ? 'guest' : u.role }; }
}

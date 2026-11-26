import { CanActivate, createParamDecorator, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities';

export enum Role { OWNER = 'owner', PROVIDER = 'provider', TRAINER = 'trainer', BUSINESS = 'business', ADMIN = 'admin' }

export const Public = () => SetMetadata('isPublic', true);
export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext): User => ctx.switchToHttp().getRequest().user);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private reflector: Reflector, private jwt: JwtService, @InjectRepository(User) private users: Repository<User>) {}

  async canActivate(ctx: ExecutionContext) {
    const targets = [ctx.getHandler(), ctx.getClass()];
    const req = ctx.switchToHttp().getRequest();
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', targets);
    const header: string | undefined = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;

    if (token) {
      try {
        const { sub, guest } = await this.jwt.verifyAsync<{ sub: string; guest?: boolean }>(token);
        const user = await this.users.findOne({ where: { id: sub } });
        if (user && user.status === 'active') { req.user = user; req.guest = !!guest; }
      } catch { /* treated as anonymous below */ }
    }
    if (isPublic) return true;
    if (!req.user) throw new UnauthorizedException();
    // Guest sessions can only read.
    if (req.guest && req.method !== 'GET') throw new ForbiddenException('Guest mode is read-only');

    const roles = this.reflector.getAllAndOverride<Role[] | undefined>('roles', targets);
    if (roles?.length && !roles.includes(req.user.role)) throw new ForbiddenException('Insufficient role');
    return true;
  }
}

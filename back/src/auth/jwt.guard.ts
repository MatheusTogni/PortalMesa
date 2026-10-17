import {
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const REQUIRED_MODULE_KEY = 'requiredModule';
export const RequireModulo = (...modulos: string[]) => SetMetadata(REQUIRED_MODULE_KEY, modulos);

@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly secret: string;

  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
  ) {
    const secret = this.config.get<string>('JWT_SECRET');
    if (!secret) throw new Error('JWT_SECRET não definido. Configure a variável de ambiente JWT_SECRET.');
    this.secret = secret;
  }

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);

    if (!token) throw new UnauthorizedException('Token não fornecido');

    try {
      request.user = this.jwt.verify(token, { secret: this.secret });
    } catch {
      throw new UnauthorizedException('Token inválido ou expirado');
    }

    const requiredModulos = this.reflector.getAllAndOverride<string[]>(REQUIRED_MODULE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (requiredModulos && requiredModulos.length > 0) {
      const userModulos: string[] = request.user?.modulos ?? [];
      const hasAccess = requiredModulos.some((m) => userModulos.includes(m));
      if (!hasAccess) {
        throw new ForbiddenException('Acesso negado para este módulo');
      }
    }

    return true;
  }

  private extractToken(request: any): string | null {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : null;
  }
}

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, senha: string) {
    const user = await this.db.queryOne<any>(
      'SELECT id, nome, email, senha_hash FROM usuarios WHERE email = $1',
      [email],
    );

    if (!user) throw new UnauthorizedException('Credenciais inválidas');

    const senhaValida = await bcrypt.compare(senha, user.senha_hash);
    if (!senhaValida) throw new UnauthorizedException('Credenciais inválidas');

    const payload = { sub: user.id, email: user.email, nome: user.nome };
    return {
      access_token: this.jwt.sign(payload),
      user: { id: user.id, nome: user.nome, email: user.email },
    };
  }
}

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

  async login(login: string, senha: string) {
    const user = await this.db.queryOne<any>(
      'SELECT id, nome, login, senha_hash FROM sis_usuarios WHERE login = $1',
      [login],
    );

    if (!user) throw new UnauthorizedException('Credenciais inválidas');

    const senhaValida = await bcrypt.compare(senha, user.senha_hash);
    if (!senhaValida) throw new UnauthorizedException('Credenciais inválidas');

    const modulosRows = await this.db.query<{ modulo: string }>(
      'SELECT modulo FROM sis_usuarios_modulos WHERE usuario_id = $1',
      [user.id],
    );
    const modulos = modulosRows.map((r) => r.modulo);

    const payload = { sub: user.id, login: user.login, nome: user.nome, modulos };
    return {
      access_token: this.jwt.sign(payload),
      user: { id: user.id, nome: user.nome, login: user.login, modulos },
    };
  }
}

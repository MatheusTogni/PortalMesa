import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { PessoasModule } from './pessoas/pessoas.module';
import { RoupasModule } from './roupas/roupas.module';
import { AtividadesModule } from './atividades/atividades.module';
import { FamiliasModule } from './familias/familias.module';
import { PessoasAcompanhamentoModule } from './pessoas-acompanhamento/pessoas-acompanhamento.module';
import { AdminModule } from './admin/admin.module';
import { FinanceiroModule } from './financeiro/financeiro.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AuthModule,
    PessoasModule,
    RoupasModule,
    AtividadesModule,
    FamiliasModule,
    PessoasAcompanhamentoModule,
    AdminModule,
    FinanceiroModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}

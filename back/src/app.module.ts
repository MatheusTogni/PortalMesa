import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { SocialModule } from './social/social.module';
import { RoupasModule } from './roupas/roupas.module';
import { OficinasModule } from './oficinas/oficinas.module';
import { EventosModule } from './eventos/eventos.module';
import { FinanceiroModule } from './financeiro/financeiro.module';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AuthModule,
    SocialModule,
    RoupasModule,
    OficinasModule,
    EventosModule,
    FinanceiroModule,
    AdminModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}

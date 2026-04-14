import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { PessoasModule } from './pessoas/pessoas.module';
import { RoupasModule } from './roupas/roupas.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    PessoasModule,
    RoupasModule,
  ],
})
export class AppModule {}

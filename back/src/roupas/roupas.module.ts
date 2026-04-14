import { Module } from '@nestjs/common';
import { RoupasController } from './roupas.controller';
import { RoupasService } from './roupas.service';

@Module({
  controllers: [RoupasController],
  providers: [RoupasService],
})
export class RoupasModule {}

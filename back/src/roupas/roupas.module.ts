import { Module } from '@nestjs/common';
import { RoupasController } from './roupas.controller';
import { RoupasService } from './roupas.service';
import { SocialModule } from '../social/social.module';

@Module({
  imports: [SocialModule],
  controllers: [RoupasController],
  providers: [RoupasService],
})
export class RoupasModule {}

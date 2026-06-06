import { Module } from '@nestjs/common';
import { AtividadesController } from './atividades.controller';
import { AtividadesService } from './atividades.service';
import { PessoasModule } from '../pessoas/pessoas.module';

@Module({
  imports: [PessoasModule],
  controllers: [AtividadesController],
  providers: [AtividadesService],
})
export class AtividadesModule {}

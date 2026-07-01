import { Module } from '@nestjs/common';
import { PessoasAcompanhamentoController } from './pessoas-acompanhamento.controller';
import { PessoasAcompanhamentoService } from './pessoas-acompanhamento.service';

@Module({
  controllers: [PessoasAcompanhamentoController],
  providers: [PessoasAcompanhamentoService],
  exports: [PessoasAcompanhamentoService],
})
export class PessoasAcompanhamentoModule {}

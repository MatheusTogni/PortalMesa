import { Module } from '@nestjs/common';
import { PessoasController } from './pessoas.controller';
import { PessoasService } from './pessoas.service';
import { DocumentosController } from './documentos.controller';
import { DocumentosService } from './documentos.service';
import { VisitasController } from './visitas.controller';
import { VisitasService } from './visitas.service';
import { CriancasController } from './criancas.controller';
import { CriancasService } from './criancas.service';
import { CadastrosController } from './cadastros.controller';
import { CadastrosService } from './cadastros.service';

@Module({
  controllers: [PessoasController, DocumentosController, VisitasController, CriancasController, CadastrosController],
  providers: [PessoasService, DocumentosService, VisitasService, CriancasService, CadastrosService],
  exports: [PessoasService],
})
export class SocialModule {}

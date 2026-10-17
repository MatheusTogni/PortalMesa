import { Module } from '@nestjs/common';
import { PessoasController } from './pessoas.controller';
import { PessoasService } from './pessoas.service';
import { DocumentosController } from './documentos.controller';
import { DocumentosService } from './documentos.service';
import { VisitasController } from './visitas.controller';
import { VisitasService } from './visitas.service';
import { OficinasController } from './oficinas.controller';
import { OficinasService } from './oficinas.service';

@Module({
  controllers: [PessoasController, DocumentosController, VisitasController, OficinasController],
  providers: [PessoasService, DocumentosService, VisitasService, OficinasService],
  exports: [PessoasService],
})
export class SocialModule {}

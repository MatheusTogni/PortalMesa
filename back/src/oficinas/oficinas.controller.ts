import {
  Controller, Get, Post, Put, Delete, Param, Body, Query, Req, HttpCode, HttpStatus, ParseUUIDPipe,
} from '@nestjs/common';
import { RequireModulo } from '../auth/jwt.guard';
import { OficinasService, type UsuarioLogado } from './oficinas.service';
import {
  SalvarOficinaDto, InscreverDto, SalvarChamadaDto, DataQueryDto, FrequenciaQueryDto,
} from './oficinas.dto';

type Requisicao = { user: UsuarioLogado };

// Cadastro de oficinas, professores e inscrições: só o social.
// Consulta, chamada e frequência: social (todas) ou professor (`oficinas`, só as suas).
@Controller('oficinas')
@RequireModulo('social')
export class OficinasController {
  constructor(private readonly service: OficinasService) {}

  @Get()
  @RequireModulo('social', 'oficinas')
  findAll(@Req() req: Requisicao) {
    return this.service.findAll(req.user);
  }

  @Get('professores')
  listProfessores() {
    return this.service.listProfessores();
  }

  @Get('frequencia')
  @RequireModulo('social', 'oficinas')
  frequencia(@Query() query: FrequenciaQueryDto, @Req() req: Requisicao) {
    return this.service.frequencia(query.oficina_id, query.inicio, query.fim, req.user);
  }

  @Get('sem-chamada-hoje')
  @RequireModulo('social', 'oficinas')
  semChamadaHoje(@Req() req: Requisicao) {
    return this.service.semChamadaHoje(req.user);
  }

  @Delete('inscricoes/:inscricaoId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removerInscricao(@Param('inscricaoId', ParseUUIDPipe) inscricaoId: string) {
    return this.service.removerInscricao(inscricaoId);
  }

  @Get(':id')
  @RequireModulo('social', 'oficinas')
  findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: Requisicao) {
    return this.service.findOne(id, req.user);
  }

  @Post()
  create(@Body() dto: SalvarOficinaDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarOficinaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }

  @Get(':id/inscricoes')
  @RequireModulo('social', 'oficinas')
  listInscricoes(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Requisicao,
    @Query('encerradas') encerradas?: string,
  ) {
    return this.service.listInscricoes(id, req.user, encerradas === 'true');
  }

  @Post(':id/inscricoes')
  inscrever(@Param('id', ParseUUIDPipe) id: string, @Body() dto: InscreverDto) {
    return this.service.inscrever(id, dto);
  }

  @Get(':id/chamada')
  @RequireModulo('social', 'oficinas')
  getChamada(@Param('id', ParseUUIDPipe) id: string, @Query() query: DataQueryDto, @Req() req: Requisicao) {
    return this.service.getChamada(id, query.data, req.user);
  }

  @Put(':id/chamada')
  @RequireModulo('social', 'oficinas')
  salvarChamada(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarChamadaDto, @Req() req: Requisicao) {
    return this.service.salvarChamada(id, dto, req.user);
  }

  @Delete(':id/chamada')
  @RequireModulo('social', 'oficinas')
  @HttpCode(HttpStatus.NO_CONTENT)
  removerChamada(@Param('id', ParseUUIDPipe) id: string, @Query() query: DataQueryDto, @Req() req: Requisicao) {
    return this.service.removerChamada(id, query.data, req.user);
  }
}

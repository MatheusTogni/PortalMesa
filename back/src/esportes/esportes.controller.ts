import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { EsportesService } from './esportes.service';
import {
  CreateEsporteDto, UpdateEsporteDto,
  CreateAlunoDto, UpdateAlunoDto,
  VincularAlunoAtividadeDto,
  CreateChamadaDto,
} from './esportes.dto';

@Controller('esportes')
export class EsportesController {
  constructor(private readonly svc: EsportesService) {}

  // ─── Atividades ──────────────────────────────────────────────────────────────

  @Get()
  findAll(@Query('modulo') modulo?: string) {
    return this.svc.findAllAtividades(modulo);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.svc.findOneAtividade(id);
  }

  @Post()
  create(@Body() dto: CreateEsporteDto) {
    return this.svc.createAtividade(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateEsporteDto) {
    return this.svc.updateAtividade(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.svc.removeAtividade(id);
  }

  // ─── Alunos ──────────────────────────────────────────────────────────────────

  @Get('alunos/lista')
  findAllAlunos(@Query('search') search?: string) {
    return this.svc.findAllAlunos(search);
  }

  @Get('alunos/:id')
  findOneAluno(@Param('id') id: string) {
    return this.svc.findOneAluno(id);
  }

  @Post('alunos')
  createAluno(@Body() dto: CreateAlunoDto) {
    return this.svc.createAluno(dto);
  }

  @Patch('alunos/:id')
  updateAluno(@Param('id') id: string, @Body() dto: UpdateAlunoDto) {
    return this.svc.updateAluno(id, dto);
  }

  @Delete('alunos/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeAluno(@Param('id') id: string) {
    return this.svc.removeAluno(id);
  }

  // ─── Vínculos ────────────────────────────────────────────────────────────────

  @Get(':atividadeId/alunos')
  findAlunosByAtividade(@Param('atividadeId') atividadeId: string) {
    return this.svc.findAlunosByAtividade(atividadeId);
  }

  @Get('alunos/:alunoId/atividades')
  findAtividadesByAluno(@Param('alunoId') alunoId: string) {
    return this.svc.findAtividadesByAluno(alunoId);
  }

  @Post('vincular')
  vincular(@Body() dto: VincularAlunoAtividadeDto) {
    return this.svc.vincularAlunoAtividade(dto);
  }

  @Delete('vincular/:alunoId/:atividadeId')
  @HttpCode(HttpStatus.NO_CONTENT)
  desvincular(
    @Param('alunoId') alunoId: string,
    @Param('atividadeId') atividadeId: string,
  ) {
    return this.svc.desvincularAlunoAtividade(alunoId, atividadeId);
  }

  // ─── Chamadas ─────────────────────────────────────────────────────────────────

  @Get('chamadas/lista')
  findAllChamadas(
    @Query('atividadeId') atividadeId?: string,
    @Query('modulo') modulo?: string,
  ) {
    return this.svc.findAllChamadas(atividadeId, modulo);
  }

  @Get('chamadas/:id')
  findChamadaDetalhes(@Param('id') id: string) {
    return this.svc.findChamadaDetalhes(id);
  }

  @Post('chamadas')
  createChamada(@Body() dto: CreateChamadaDto) {
    return this.svc.createChamada(dto);
  }

  // ─── Relatórios ───────────────────────────────────────────────────────────────

  @Get('relatorio/frequencia')
  relatorioFrequencia(
    @Query('atividadeId') atividadeId?: string,
    @Query('alunoId') alunoId?: string,
    @Query('modulo') modulo?: string,
  ) {
    return this.svc.relatorioFrequencia(atividadeId, alunoId, modulo);
  }

  @Get('relatorio/aluno/:alunoId')
  frequenciaByAluno(@Param('alunoId') alunoId: string) {
    return this.svc.frequenciaByAluno(alunoId);
  }
}

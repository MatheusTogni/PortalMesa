import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, Query, Request, HttpCode, HttpStatus,
} from '@nestjs/common';
import { AtividadesService } from './atividades.service';
import {
  CreateAtividadeDto, UpdateAtividadeDto,
  CreateAlunoDto, UpdateAlunoDto,
  VincularAlunoAtividadeDto,
  CreateChamadaDto, UpdateChamadaDto,
} from './atividades.dto';
import { RequireModulo } from '../auth/jwt.guard';
import { PessoasService } from '../pessoas/pessoas.service';

@Controller('atividades')
@RequireModulo('esportes', 'artes')
export class AtividadesController {
  constructor(
    private readonly svc: AtividadesService,
    private readonly pessoasSvc: PessoasService,
  ) {}

  // ─── Atividades ──────────────────────────────────────────────────────────────

  @Get()
  findAll(@Request() req: any) {
    return this.svc.findAllAtividades(req.user.modulo);
  }

  @Post()
  create(@Body() dto: CreateAtividadeDto) {
    return this.svc.createAtividade(dto);
  }

  // ─── Alunos ──────────────────────────────────────────────────────────────────

  @Get('alunos/lista')
  findAllAlunos(@Query('search') search?: string) {
    return this.svc.findAllAlunos(search);
  }

  @Get('alunos/:id/atividades')
  findAtividadesByAluno(@Param('id') alunoId: string) {
    return this.svc.findAtividadesByAluno(alunoId);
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
    @Request() req: any,
    @Query('atividadeId') atividadeId?: string,
  ) {
    return this.svc.findAllChamadas(atividadeId, req.user.modulo);
  }

  @Get('chamadas/:id')
  findChamadaDetalhes(@Param('id') id: string) {
    return this.svc.findChamadaDetalhes(id);
  }

  @Post('chamadas')
  createChamada(@Body() dto: CreateChamadaDto) {
    return this.svc.createChamada(dto);
  }

  @Patch('chamadas/:id')
  updateChamada(@Param('id') id: string, @Body() dto: UpdateChamadaDto) {
    return this.svc.updateChamada(id, dto);
  }

  // ─── Relatórios ───────────────────────────────────────────────────────────────

  @Get('relatorio/frequencia')
  relatorioFrequencia(
    @Request() req: any,
    @Query('atividadeId') atividadeId?: string,
    @Query('alunoId') alunoId?: string,
  ) {
    return this.svc.relatorioFrequencia(atividadeId, alunoId, req.user.modulo);
  }

  @Get('relatorio/aluno/:alunoId')
  frequenciaByAluno(@Param('alunoId') alunoId: string) {
    return this.svc.frequenciaByAluno(alunoId);
  }

  // ─── Pessoas (busca para responsável de aluno) ────────────────────────────────

  @Get('pessoas/busca')
  buscarPessoas(@Query('search') search?: string) {
    return this.pessoasSvc.findAll(search);
  }

  // ─── Atividades (rotas com :id devem vir por último) ─────────────────────────

  @Get(':id/alunos')
  findAlunosByAtividade(@Param('id') atividadeId: string) {
    return this.svc.findAlunosByAtividade(atividadeId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.svc.findOneAtividade(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAtividadeDto) {
    return this.svc.updateAtividade(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.svc.removeAtividade(id);
  }
}

import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, Query, HttpCode, HttpStatus, ParseUUIDPipe,
} from '@nestjs/common';
import { RoupasService } from './roupas.service';
import { CreateMovimentacaoDto, ElegibilidadeQueryDto, UpdateMovimentacaoDto } from './roupas.dto';
import { RequireModulo } from '../auth/jwt.guard';

@Controller('roupas')
@RequireModulo('roupas')
export class RoupasController {
  constructor(private readonly roupasService: RoupasService) {}

  @Get()
  findAll() {
    return this.roupasService.findAll();
  }

  // Totais do mês corrente para a página Início, sem baixar todas as movimentações.
  @Get('resumo-mes')
  resumoMes() {
    return this.roupasService.resumoMes();
  }

  @Get('pessoa/:pessoaId')
  findByPessoa(@Param('pessoaId', ParseUUIDPipe) pessoaId: string) {
    return this.roupasService.findByPessoa(pessoaId);
  }

  @Get('pessoa/:pessoaId/total')
  totalByPessoa(@Param('pessoaId', ParseUUIDPipe) pessoaId: string) {
    return this.roupasService.totalByPessoa(pessoaId);
  }

  @Get('pessoa/:pessoaId/elegibilidade')
  @RequireModulo('roupas', 'social')
  elegibilidade(@Param('pessoaId', ParseUUIDPipe) pessoaId: string, @Query() query: ElegibilidadeQueryDto) {
    return this.roupasService.elegibilidade(pessoaId, query.data, query.ignorar, query.tipo);
  }

  @Post()
  create(@Body() dto: CreateMovimentacaoDto) {
    return this.roupasService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateMovimentacaoDto) {
    return this.roupasService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.roupasService.remove(id);
  }
}

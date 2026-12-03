import {
  Controller, Get, Post, Put, Delete,
  Param, Body, Query, HttpCode, HttpStatus, ParseUUIDPipe, ParseEnumPipe,
} from '@nestjs/common';
import { PessoasService, type SituacaoRetirada } from './pessoas.service';
import { SalvarPessoaDto, CheckDuplicateDto } from './pessoas.dto';
import { RequireModulo } from '../auth/jwt.guard';

@Controller('social/pessoas')
@RequireModulo('social')
export class PessoasController {
  constructor(private readonly pessoasService: PessoasService) {}

  // Roupas só lê a lista (busca de pessoa na movimentação e dashboard).
  @Get()
  @RequireModulo('social', 'roupas')
  findAll(
    @Query('search') search?: string,
    @Query('limit') limit?: string,
    @Query('situacao', new ParseEnumPipe({ pode: 'pode', nao_pode: 'nao_pode' }, { optional: true }))
    situacao?: SituacaoRetirada,
  ) {
    return this.pessoasService.findAll(search, limit ? parseInt(limit, 10) : undefined, situacao);
  }

  // Totais para a página Início, sem baixar a lista inteira.
  @Get('contagem')
  contagem() {
    return this.pessoasService.contagem();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.pessoasService.findOne(id);
  }

  @Post()
  create(@Body() dto: SalvarPessoaDto) {
    return this.pessoasService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarPessoaDto) {
    return this.pessoasService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.pessoasService.remove(id);
  }

  @Post('check-duplicate')
  checkDuplicate(@Body() dto: CheckDuplicateDto) {
    return this.pessoasService.checkDuplicate(dto.nome, dto.telefone, dto.excludeId);
  }
}

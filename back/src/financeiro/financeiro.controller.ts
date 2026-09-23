import {
  Controller, Get, Post, Put, Delete,
  Param, Body, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { FinanceiroService } from './financeiro.service';
import {
  CreateFinanceiroCategoriaDto,
  UpdateFinanceiroCategoriaDto,
  CreateFinanceiroLancamentoDto,
  UpdateFinanceiroLancamentoDto,
  FindLancamentosQueryDto,
} from './financeiro.dto';
import { RequireModulo } from '../auth/jwt.guard';

@Controller('financeiro')
@RequireModulo('financeiro')
export class FinanceiroController {
  constructor(private readonly financeiroService: FinanceiroService) {}

  @Get('categorias')
  findAllCategorias() {
    return this.financeiroService.findAllCategorias();
  }

  @Post('categorias')
  createCategoria(@Body() dto: CreateFinanceiroCategoriaDto) {
    return this.financeiroService.createCategoria(dto);
  }

  @Put('categorias/:id')
  updateCategoria(@Param('id') id: string, @Body() dto: UpdateFinanceiroCategoriaDto) {
    return this.financeiroService.updateCategoria(id, dto);
  }

  @Delete('categorias/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeCategoria(@Param('id') id: string) {
    return this.financeiroService.removeCategoria(id);
  }

  @Get('lancamentos')
  findAllLancamentos(@Query() query: FindLancamentosQueryDto) {
    return this.financeiroService.findAllLancamentos(query.data_inicio, query.data_fim);
  }

  @Get('lancamentos/:id')
  findOneLancamento(@Param('id') id: string) {
    return this.financeiroService.findOneLancamento(id);
  }

  @Post('lancamentos')
  createLancamento(@Body() dto: CreateFinanceiroLancamentoDto) {
    return this.financeiroService.createLancamento(dto);
  }

  @Put('lancamentos/:id')
  updateLancamento(@Param('id') id: string, @Body() dto: UpdateFinanceiroLancamentoDto) {
    return this.financeiroService.updateLancamento(id, dto);
  }

  @Delete('lancamentos/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeLancamento(@Param('id') id: string) {
    return this.financeiroService.removeLancamento(id);
  }
}

import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, HttpCode, HttpStatus,
} from '@nestjs/common';
import { RoupasService } from './roupas.service';
import { CreateMovimentacaoDto, UpdateMovimentacaoDto } from './roupas.dto';
import { RequireModulo } from '../auth/jwt.guard';

@Controller('roupas')
@RequireModulo('roupas')
export class RoupasController {
  constructor(private readonly roupasService: RoupasService) {}

  @Get()
  findAll() {
    return this.roupasService.findAll();
  }

  @Get('pessoa/:pessoaId')
  findByPessoa(@Param('pessoaId') pessoaId: string) {
    return this.roupasService.findByPessoa(pessoaId);
  }

  @Get('pessoa/:pessoaId/total')
  totalByPessoa(@Param('pessoaId') pessoaId: string) {
    return this.roupasService.totalByPessoa(pessoaId);
  }

  @Post()
  create(@Body() dto: CreateMovimentacaoDto) {
    return this.roupasService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMovimentacaoDto) {
    return this.roupasService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.roupasService.remove(id);
  }
}

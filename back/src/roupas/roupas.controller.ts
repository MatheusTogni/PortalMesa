import {
  Controller, Get, Post, Delete,
  Param, Body, HttpCode, HttpStatus,
} from '@nestjs/common';
import { RoupasService } from './roupas.service';
import { CreateMovimentacaoDto } from './roupas.dto';

@Controller('roupas')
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

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.roupasService.remove(id);
  }
}

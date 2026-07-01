import {
  Controller, Get, Post, Put, Delete,
  Param, Body, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { PessoasAcompanhamentoService } from './pessoas-acompanhamento.service';
import { CreatePessoaAcompanhamentoDto, UpdatePessoaAcompanhamentoDto } from './pessoas-acompanhamento.dto';
import { RequireModulo } from '../auth/jwt.guard';

@Controller('pessoas-acompanhamento')
@RequireModulo('familias')
export class PessoasAcompanhamentoController {
  constructor(private readonly service: PessoasAcompanhamentoService) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.service.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreatePessoaAcompanhamentoDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePessoaAcompanhamentoDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}

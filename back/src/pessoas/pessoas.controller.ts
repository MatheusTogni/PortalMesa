import {
  Controller, Get, Post, Put, Delete,
  Param, Body, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { PessoasService } from './pessoas.service';
import { CreatePessoaDto, UpdatePessoaDto, CheckDuplicateDto } from './pessoas.dto';
import { RequireModulo } from '../auth/jwt.guard';

@Controller('pessoas')
@RequireModulo('roupas')
export class PessoasController {
  constructor(private readonly pessoasService: PessoasService) {}

  @Get()
  findAll(@Query('search') search?: string, @Query('limit') limit?: string) {
    return this.pessoasService.findAll(search, limit ? parseInt(limit, 10) : undefined);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.pessoasService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreatePessoaDto) {
    return this.pessoasService.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePessoaDto) {
    return this.pessoasService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.pessoasService.remove(id);
  }

  @Post('check-duplicate')
  checkDuplicate(@Body() dto: CheckDuplicateDto) {
    return this.pessoasService.checkDuplicate(dto.nome, dto.telefone, dto.excludeId);
  }
}

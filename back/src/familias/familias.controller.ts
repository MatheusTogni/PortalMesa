import {
  Controller, Get, Post, Put, Delete, Patch,
  Param, Body, Query, HttpCode, HttpStatus,
} from '@nestjs/common';
import { FamiliasService } from './familias.service';
import { CreateFamiliaDto, UpdateFamiliaDto, VincularMembroDto, BuscaMembroDto } from './familias.dto';
import { RequireModulo } from '../auth/jwt.guard';

@Controller('familias')
@RequireModulo('familias')
export class FamiliasController {
  constructor(private readonly familiasService: FamiliasService) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.familiasService.findAll(search);
  }

  @Get('buscar-membros')
  buscarMembros(@Query('search') search?: string) {
    return this.familiasService.buscarMembros(search ?? '');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.familiasService.findOne(id);
  }

  @Get(':id/membros')
  findMembros(@Param('id') id: string) {
    return this.familiasService.findMembros(id);
  }

  @Post()
  create(@Body() dto: CreateFamiliaDto) {
    return this.familiasService.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFamiliaDto) {
    return this.familiasService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.familiasService.remove(id);
  }

  @Patch(':id/vincular')
  vincular(@Param('id') id: string, @Body() dto: VincularMembroDto) {
    return this.familiasService.vincularMembro(id, dto.id, dto.tipo);
  }

  @Patch('desvincular/:tipo/:membroId')
  @HttpCode(HttpStatus.NO_CONTENT)
  desvincular(@Param('membroId') membroId: string, @Param('tipo') tipo: string) {
    return this.familiasService.desvincularMembro(membroId, tipo);
  }
}

import {
  Controller, Get, Post, Put, Delete,
  Param, Body, Query, HttpCode, HttpStatus, ParseUUIDPipe,
} from '@nestjs/common';
import { RequireModulo } from '../auth/jwt.guard';
import { CriancasService } from './criancas.service';
import { SalvarCriancaDto } from './criancas.dto';

@Controller('social/criancas')
@RequireModulo('social')
export class CriancasController {
  constructor(private readonly service: CriancasService) {}

  @Get()
  findAll(@Query('search') search?: string, @Query('limit') limit?: string) {
    return this.service.findAll(search, limit ? parseInt(limit, 10) : undefined);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: SalvarCriancaDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarCriancaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}

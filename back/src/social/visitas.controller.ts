import {
  Controller, Get, Post, Put, Delete, Param, Body, Query, Req,
  HttpCode, HttpStatus, ParseUUIDPipe,
} from '@nestjs/common';
import { RequireModulo } from '../auth/jwt.guard';
import { VisitasService } from './visitas.service';
import { CreateVisitaDto, UpdateVisitaDto } from './visitas.dto';

@Controller('social/visitas')
@RequireModulo('social')
export class VisitasController {
  constructor(private readonly visitasService: VisitasService) {}

  @Get()
  findAll(@Query('pessoa_id', new ParseUUIDPipe({ optional: true })) pessoaId?: string) {
    return this.visitasService.findAll(pessoaId);
  }

  @Post()
  create(@Body() dto: CreateVisitaDto, @Req() req: { user: { sub: string } }) {
    return this.visitasService.create(dto, req.user.sub);
  }

  @Put(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateVisitaDto) {
    return this.visitasService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.visitasService.remove(id);
  }
}

import {
  Controller, Get, Post, Put, Delete, Param, Body, HttpCode, HttpStatus,
  ParseUUIDPipe, ParseEnumPipe,
} from '@nestjs/common';
import { RequireModulo } from '../auth/jwt.guard';
import { OficinasService, TIPOS_CADASTRO, type TipoCadastro } from './oficinas.service';
import { SalvarOficinaDto, CreateItemCadastroDto } from './oficinas.dto';

const tipoCadastroPipe = new ParseEnumPipe(Object.fromEntries(TIPOS_CADASTRO.map((t) => [t, t])));

@Controller('social')
@RequireModulo('social')
export class OficinasController {
  constructor(private readonly oficinasService: OficinasService) {}

  @Get('oficinas')
  findAll() {
    return this.oficinasService.findAll();
  }

  @Post('oficinas')
  create(@Body() dto: SalvarOficinaDto) {
    return this.oficinasService.create(dto);
  }

  @Put('oficinas/:id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarOficinaDto) {
    return this.oficinasService.update(id, dto);
  }

  @Delete('oficinas/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.oficinasService.remove(id);
  }

  // Áreas de emprego, escolas e auxílios: /social/cadastros/areas-emprego, /escolas, /auxilios
  @Get('cadastros/:tipo')
  listCadastro(@Param('tipo', tipoCadastroPipe) tipo: TipoCadastro) {
    return this.oficinasService.listCadastro(tipo);
  }

  @Post('cadastros/:tipo')
  createCadastro(@Param('tipo', tipoCadastroPipe) tipo: TipoCadastro, @Body() dto: CreateItemCadastroDto) {
    return this.oficinasService.createCadastro(tipo, dto.nome);
  }
}

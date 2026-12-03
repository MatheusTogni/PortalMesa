import {
  Controller, Get, Post, Put, Delete, Param, Body, HttpCode, HttpStatus,
  ParseUUIDPipe, ParseEnumPipe,
} from '@nestjs/common';
import { RequireModulo } from '../auth/jwt.guard';
import { CadastrosService, TIPOS_CADASTRO, type TipoCadastro } from './cadastros.service';
import { SalvarItemCadastroDto } from './cadastros.dto';

const tipoCadastroPipe = new ParseEnumPipe(Object.fromEntries(TIPOS_CADASTRO.map((t) => [t, t])));

// Áreas de emprego, escolas e auxílios: /social/cadastros/areas-emprego, /escolas, /auxilios.
// O social usa (e cria inline) nos formulários; a tela de Configurações (admin) edita e exclui.
@Controller('social/cadastros')
@RequireModulo('social', 'admin')
export class CadastrosController {
  constructor(private readonly service: CadastrosService) {}

  @Get(':tipo')
  list(@Param('tipo', tipoCadastroPipe) tipo: TipoCadastro) {
    return this.service.list(tipo);
  }

  @Post(':tipo')
  create(@Param('tipo', tipoCadastroPipe) tipo: TipoCadastro, @Body() dto: SalvarItemCadastroDto) {
    return this.service.create(tipo, dto.nome);
  }

  @Put(':tipo/:id')
  @RequireModulo('admin')
  update(
    @Param('tipo', tipoCadastroPipe) tipo: TipoCadastro,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SalvarItemCadastroDto,
  ) {
    return this.service.update(tipo, id, dto.nome);
  }

  @Delete(':tipo/:id')
  @RequireModulo('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('tipo', tipoCadastroPipe) tipo: TipoCadastro, @Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(tipo, id);
  }
}

import {
  Controller, Get, Post, Put, Patch, Delete, Param, Body, Req, HttpCode, HttpStatus, ParseUUIDPipe,
} from '@nestjs/common';
import { RequireModulo } from '../auth/jwt.guard';
import { EventosService, type UsuarioLogado } from './eventos.service';
import {
  SalvarProdutoDto, SalvarEventoDto, SituacaoEventoDto, RegistrarLancamentoDto, AjusteDto,
} from './eventos.dto';

type Requisicao = { user: UsuarioLogado };

// Vendedor (`eventos`): só vê eventos abertos e registra. Cadastro, abrir/fechar e ajustes: só `admin`.
@Controller('eventos')
@RequireModulo('eventos', 'admin')
export class EventosController {
  constructor(private readonly service: EventosService) {}

  @Get('abertos')
  abertos() {
    return this.service.abertos();
  }

  @Get('produtos')
  @RequireModulo('admin')
  listProdutos() {
    return this.service.listProdutos();
  }

  @Post('produtos')
  @RequireModulo('admin')
  createProduto(@Body() dto: SalvarProdutoDto) {
    return this.service.createProduto(dto);
  }

  @Put('produtos/:id')
  @RequireModulo('admin')
  updateProduto(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarProdutoDto) {
    return this.service.updateProduto(id, dto);
  }

  @Delete('produtos/:id')
  @RequireModulo('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeProduto(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.removeProduto(id);
  }

  @Get()
  @RequireModulo('admin')
  findAll() {
    return this.service.findAll();
  }

  @Post()
  @RequireModulo('admin')
  create(@Body() dto: SalvarEventoDto) {
    return this.service.create(dto);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: Requisicao) {
    return this.service.findOne(id, req.user);
  }

  @Put(':id')
  @RequireModulo('admin')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarEventoDto) {
    return this.service.update(id, dto);
  }

  @Patch(':id/situacao')
  @RequireModulo('admin')
  situacao(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SituacaoEventoDto) {
    return this.service.situacao(id, dto.aberto);
  }

  @Delete(':id')
  @RequireModulo('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }

  @Get(':id/cardapio')
  cardapio(@Param('id', ParseUUIDPipe) id: string, @Req() req: Requisicao) {
    return this.service.cardapio(id, req.user);
  }

  @Get(':id/resumo')
  resumo(@Param('id', ParseUUIDPipe) id: string, @Req() req: Requisicao) {
    return this.service.resumo(id, req.user);
  }

  @Post(':id/lancamentos')
  @HttpCode(HttpStatus.NO_CONTENT)
  registrar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: RegistrarLancamentoDto, @Req() req: Requisicao) {
    return this.service.registrar(id, dto, req.user);
  }

  @Post(':id/ajustes')
  @RequireModulo('admin')
  ajustar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AjusteDto, @Req() req: Requisicao) {
    return this.service.ajustar(id, dto, req.user);
  }
}

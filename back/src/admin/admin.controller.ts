import { Controller, Get, Post, Patch, Delete, Param, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AdminService } from './admin.service';
import { RequireModulo } from '../auth/jwt.guard';
import { CreateUsuarioDto, UpdateUsuarioDto, UpdateSenhaDto } from './admin.dto';

@Controller('admin')
@RequireModulo('admin')
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Get('resumo')
  getResumoGeral() {
    return this.service.getResumoGeral();
  }

  @Get('atividades-recentes')
  getAtividadesRecentes() {
    return this.service.getAtividadesRecentes();
  }

  @Get('usuarios')
  getUsuarios() {
    return this.service.getUsuarios();
  }

  @Post('usuarios')
  createUsuario(@Body() dto: CreateUsuarioDto) {
    return this.service.createUsuario(dto);
  }

  @Patch('usuarios/:id')
  updateUsuario(@Param('id') id: string, @Body() dto: UpdateUsuarioDto) {
    return this.service.updateUsuario(id, dto);
  }

  @Patch('usuarios/:id/senha')
  updateSenha(@Param('id') id: string, @Body() dto: UpdateSenhaDto) {
    return this.service.updateSenha(id, dto.senha);
  }

  @Delete('usuarios/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeUsuario(@Param('id') id: string) {
    return this.service.removeUsuario(id);
  }
}

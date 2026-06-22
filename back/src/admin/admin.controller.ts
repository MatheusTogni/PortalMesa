import { Controller, Get } from '@nestjs/common';
import { AdminService } from './admin.service';
import { RequireModulo } from '../auth/jwt.guard';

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
}

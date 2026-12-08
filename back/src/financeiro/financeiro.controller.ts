import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Req,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { RequireModulo } from '../auth/jwt.guard';
import { FinanceiroService } from './financeiro.service';
import { ListarLancamentosDto } from './financeiro.dto';

type Requisicao = { user: { sub: string } };

// O OFX só é lido na memória; o que fica guardado são os lançamentos.
const upload = FileInterceptor('arquivo', {
  storage: memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!/\.ofx$/i.test(file.originalname))
      cb(new BadRequestException('Envie um arquivo .ofx'), false);
    else cb(null, true);
  },
});

function arquivoObrigatorio(file?: Express.Multer.File): Express.Multer.File {
  if (!file) throw new BadRequestException('Selecione um arquivo .ofx');
  return file;
}

@Controller('financeiro')
@RequireModulo('admin')
export class FinanceiroController {
  constructor(private readonly service: FinanceiroService) {}

  @Post('importacoes/previa')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(upload)
  previa(@UploadedFile() file?: Express.Multer.File) {
    return this.service.previa(arquivoObrigatorio(file).buffer);
  }

  @Post('importacoes')
  @UseInterceptors(upload)
  importar(@Req() req: Requisicao, @UploadedFile() file?: Express.Multer.File) {
    const arquivo = arquivoObrigatorio(file);
    // multer entrega o nome em latin1; converte para não corromper acentos.
    const nome = Buffer.from(arquivo.originalname, 'latin1').toString('utf8');
    return this.service.importar(arquivo.buffer, nome, req.user.sub);
  }

  @Get('importacoes')
  listImportacoes() {
    return this.service.listImportacoes();
  }

  @Delete('importacoes/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeImportacao(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.removeImportacao(id);
  }

  @Get('contas')
  listContas() {
    return this.service.listContas();
  }

  @Get('lancamentos')
  listLancamentos(@Query() query: ListarLancamentosDto) {
    return this.service.listLancamentos(query);
  }

  @Get('lancamentos/resumo')
  resumo(@Query() query: ListarLancamentosDto) {
    return this.service.resumo(query);
  }
}

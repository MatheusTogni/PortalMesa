import {
  Controller,
  Get,
  Post,
  Put,
  Body,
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
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage, memoryStorage } from 'multer';
import { mkdirSync } from 'fs';
import { randomUUID } from 'crypto';
import type { Response } from 'express';
import { RequireModulo } from '../auth/jwt.guard';
import { pastaNotasFiscais } from '../social/uploads';
import { FinanceiroService } from './financeiro.service';
import { ListarLancamentosDto, SalvarLancamentoManualDto } from './financeiro.dto';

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

const EXTENSOES_NOTA: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const uploadNota = FileInterceptor('arquivo', {
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!EXTENSOES_NOTA[file.mimetype])
      cb(new BadRequestException('Formato não aceito. Envie JPG, PNG, WEBP ou PDF.'), false);
    else cb(null, true);
  },
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      const pasta = pastaNotasFiscais();
      mkdirSync(pasta, { recursive: true });
      cb(null, pasta);
    },
    filename: (_req, file, cb) => cb(null, `${randomUUID()}${EXTENSOES_NOTA[file.mimetype]}`),
  }),
});

function arquivoObrigatorio(file?: Express.Multer.File): Express.Multer.File {
  if (!file) throw new BadRequestException('Selecione um arquivo .ofx');
  return file;
}

// Consultas também liberadas para o usuário só leitura; o resto exige admin.
const LEITURA = ['admin', 'financeiro_leitura'];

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
  @RequireModulo(...LEITURA)
  listContas() {
    return this.service.listContas();
  }

  @Get('lancamentos')
  @RequireModulo(...LEITURA)
  listLancamentos(@Query() query: ListarLancamentosDto) {
    return this.service.listLancamentos(query);
  }

  @Get('lancamentos/resumo')
  @RequireModulo(...LEITURA)
  resumo(@Query() query: ListarLancamentosDto) {
    return this.service.resumo(query);
  }

  @Get('lancamentos/manuais')
  listManuais() {
    return this.service.listManuais();
  }

  @Post('lancamentos')
  criarManual(@Req() req: Requisicao, @Body() dto: SalvarLancamentoManualDto) {
    return this.service.criarManual(dto, req.user.sub);
  }

  @Put('lancamentos/:id')
  atualizarManual(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SalvarLancamentoManualDto) {
    return this.service.atualizarManual(id, dto);
  }

  @Delete('lancamentos/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removerManual(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.removerManual(id);
  }

  @Get('lancamentos/:id/notas')
  @RequireModulo(...LEITURA)
  listNotas(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.listNotas(id);
  }

  // Um arquivo por requisição: várias folhas sobem em sequência, cada envio abaixo do limite do nginx.
  @Post('lancamentos/:id/notas')
  @UseInterceptors(uploadNota)
  anexarNota(@Param('id', ParseUUIDPipe) id: string, @UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Selecione um arquivo');
    return this.service.anexarNota(id, file);
  }

  @Get('notas/:notaId/arquivo')
  @RequireModulo(...LEITURA)
  async baixarNota(@Param('notaId', ParseUUIDPipe) notaId: string, @Res() res: Response) {
    const nota = await this.service.arquivoNota(notaId);
    res.type(nota.mime_type);
    res.download(nota.caminho, nota.nome, (err) => {
      if (err && !res.headersSent) res.status(404).json({ message: 'Arquivo não encontrado' });
    });
  }

  @Delete('notas/:notaId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removerNota(@Param('notaId', ParseUUIDPipe) notaId: string) {
    return this.service.removerNota(notaId);
  }
}

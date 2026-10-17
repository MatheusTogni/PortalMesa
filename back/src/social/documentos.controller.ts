import {
  Controller, Get, Post, Delete, Param, Body, Res, HttpCode, HttpStatus,
  ParseUUIDPipe, UploadedFile, UseInterceptors, BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { mkdirSync } from 'fs';
import { randomUUID } from 'crypto';
import type { Response } from 'express';
import { RequireModulo } from '../auth/jwt.guard';
import { DocumentosService } from './documentos.service';
import { TIPOS_DOCUMENTO, UploadDocumentoDto } from './documentos.dto';
import { pastaPessoa } from './uploads';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EXTENSOES: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const upload = FileInterceptor('arquivo', {
  limits: { fileSize: 10 * 1024 * 1024 },
  // O front envia `tipo` antes do arquivo, então ele já está em req.body aqui; validar antes evita gravar arquivo órfão.
  fileFilter: (req, file, cb) => {
    if (!TIPOS_DOCUMENTO.includes(req.body?.tipo)) cb(new BadRequestException('Tipo de documento inválido'), false);
    else if (!EXTENSOES[file.mimetype]) cb(new BadRequestException('Formato não aceito. Envie PDF, JPG, PNG ou WEBP.'), false);
    else cb(null, true);
  },
  storage: diskStorage({
    // A pasta usa o id da URL, então ele é validado aqui (antes dos pipes) para evitar path traversal.
    destination: (req, _file, cb) => {
      const pessoaId = String(req.params.pessoaId);
      if (!UUID.test(pessoaId)) return cb(new BadRequestException('Pessoa inválida'), '');
      const pasta = pastaPessoa(pessoaId);
      mkdirSync(pasta, { recursive: true });
      cb(null, pasta);
    },
    filename: (_req, file, cb) => cb(null, `${randomUUID()}${EXTENSOES[file.mimetype]}`),
  }),
});

@Controller('social')
@RequireModulo('social')
export class DocumentosController {
  constructor(private readonly documentosService: DocumentosService) {}

  @Post('pessoas/:pessoaId/documentos')
  @UseInterceptors(upload)
  create(
    @Param('pessoaId', ParseUUIDPipe) pessoaId: string,
    @Body() dto: UploadDocumentoDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Selecione um arquivo');
    return this.documentosService.create(pessoaId, dto.tipo, file);
  }

  @Get('documentos/:id/arquivo')
  async download(@Param('id', ParseUUIDPipe) id: string, @Res() res: Response) {
    const doc = await this.documentosService.findArquivo(id);
    res.type(doc.mime_type);
    res.download(doc.caminho, doc.nome_original, (err) => {
      if (err && !res.headersSent) res.status(404).json({ message: 'Arquivo não encontrado' });
    });
  }

  @Delete('documentos/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.documentosService.remove(id);
  }
}

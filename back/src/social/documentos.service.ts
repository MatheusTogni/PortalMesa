import { Injectable, NotFoundException } from '@nestjs/common';
import { join } from 'path';
import { rm } from 'fs/promises';
import { DatabaseService } from '../database/database.service';
import { pastaPessoa } from './uploads';

type DocumentoRow = {
  id: string;
  pessoa_id: string;
  nome_original: string;
  arquivo: string;
  mime_type: string;
};

@Injectable()
export class DocumentosService {
  constructor(private readonly db: DatabaseService) {}

  async create(pessoaId: string, tipo: string, file: Express.Multer.File) {
    const pessoa = await this.db.queryOne(`SELECT id FROM soc_pessoas WHERE id = $1`, [pessoaId]);
    if (!pessoa) {
      await rm(file.path, { force: true });
      throw new NotFoundException('Pessoa não encontrada');
    }
    // multer entrega o nome em latin1; converte para não corromper acentos.
    const nomeOriginal = Buffer.from(file.originalname, 'latin1').toString('utf8');
    return this.db.queryOne(
      `INSERT INTO soc_documentos (pessoa_id, tipo, nome_original, arquivo, mime_type, tamanho)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, tipo, nome_original, mime_type, tamanho, created_at`,
      [pessoaId, tipo, nomeOriginal, file.filename, file.mimetype, file.size],
    );
  }

  async findArquivo(id: string) {
    const doc = await this.db.queryOne<DocumentoRow>(
      `SELECT id, pessoa_id, nome_original, arquivo, mime_type FROM soc_documentos WHERE id = $1`,
      [id],
    );
    if (!doc) throw new NotFoundException('Documento não encontrado');
    return { ...doc, caminho: join(pastaPessoa(doc.pessoa_id), doc.arquivo) };
  }

  async remove(id: string) {
    const doc = await this.findArquivo(id);
    await this.db.query(`DELETE FROM soc_documentos WHERE id = $1`, [id]);
    await rm(doc.caminho, { force: true });
  }
}

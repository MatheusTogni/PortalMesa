import { join } from 'path';

// Lido sob demanda: o .env só é carregado depois que os módulos são importados.
export function uploadsDir() {
  return process.env.UPLOADS_DIR ?? join(process.cwd(), 'uploads');
}

export function pastaNotasFiscais() {
  return join(uploadsDir(), 'notas-fiscais');
}

export function pastaPessoa(pessoaId: string) {
  return join(uploadsDir(), 'pessoas', pessoaId);
}

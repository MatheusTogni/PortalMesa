import type { PoolClient } from 'pg';

export type ColunaAluno = 'crianca_id' | 'pessoa_id';

// Inscrição sem nenhuma chamada é apagada (foi engano ou nunca começou);
// com histórico de presença, só é encerrada para não perder a frequência.
export async function encerrarInscricoes(client: PoolClient, ids: string[]) {
  if (!ids.length) return;
  await client.query(
    `DELETE FROM ofi_inscricoes i
     WHERE i.id = ANY($1::uuid[])
       AND NOT EXISTS (SELECT 1 FROM ofi_presencas p WHERE p.inscricao_id = i.id)`,
    [ids],
  );
  await client.query(
    `UPDATE ofi_inscricoes SET data_fim = GREATEST(CURRENT_DATE, data_inicio)
     WHERE id = ANY($1::uuid[]) AND data_fim IS NULL`,
    [ids],
  );
}

// Deixa o aluno com inscrição ativa exatamente nas oficinas informadas.
export async function sincronizarInscricoes(
  client: PoolClient,
  coluna: ColunaAluno,
  alunoId: string,
  oficinaIds: string[],
) {
  const { rows: ativas } = await client.query<{ id: string; oficina_id: string }>(
    `SELECT id, oficina_id FROM ofi_inscricoes WHERE ${coluna} = $1 AND data_fim IS NULL`,
    [alunoId],
  );
  const atuais = new Set(ativas.map((a) => a.oficina_id));
  const novas = [...new Set(oficinaIds)].filter((id) => !atuais.has(id));
  if (novas.length) {
    await client.query(
      `INSERT INTO ofi_inscricoes (oficina_id, ${coluna}) SELECT UNNEST($2::uuid[]), $1`,
      [alunoId, novas],
    );
  }
  await encerrarInscricoes(
    client,
    ativas.filter((a) => !oficinaIds.includes(a.oficina_id)).map((a) => a.id),
  );
}

// Oficinas em que o aluno está inscrito hoje, como JSON [{id, nome}] — para usar dentro de um SELECT.
export const oficinasAtivasJson = (coluna: ColunaAluno, alunoExpr: string) => `
  COALESCE((SELECT json_agg(json_build_object('id', o.id, 'nome', o.nome) ORDER BY o.nome)
            FROM ofi_inscricoes i JOIN ofi_oficinas o ON o.id = i.oficina_id
            WHERE i.${coluna} = ${alunoExpr} AND i.data_fim IS NULL), '[]')`;

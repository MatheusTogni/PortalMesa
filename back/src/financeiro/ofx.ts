import { BadRequestException } from '@nestjs/common';

export type LancamentoOfx = {
  fitid: string;
  data: string; // AAAA-MM-DD
  valor: number; // negativo = saída
  historico: string | null;
  descricao: string | null;
  documento: string | null;
};

export type ExtratoOfx = {
  banco: string;
  agencia: string;
  conta: string;
  saldo: number | null;
  saldoData: string | null;
  lancamentos: LancamentoOfx[];
};

// OFX 1.x é SGML: a tag pode vir fechada ou não, então o valor vai até o próximo "<" ou fim de linha.
function tag(bloco: string, nome: string): string | null {
  const m = bloco.match(new RegExp(`<${nome}>([^<\\n]*)`, 'i'));
  const valor = m?.[1].trim();
  return valor ? valor : null;
}

function dataOfx(valor: string | null): string | null {
  const m = valor?.match(/^(\d{4})(\d{2})(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

export function lerOfx(arquivo: Buffer): ExtratoOfx {
  // A Sicoob exporta em Windows-1252 (CHARSET:1252).
  const texto = new TextDecoder('windows-1252')
    .decode(arquivo)
    .replace(/\r\n?/g, '\n');
  if (!/<OFX>/i.test(texto))
    throw new BadRequestException('Arquivo OFX inválido');

  const contaBloco =
    texto.match(/<BANKACCTFROM>([\s\S]*?)<\/BANKACCTFROM>/i)?.[1] ?? '';
  const banco = tag(contaBloco, 'BANKID');
  const conta = tag(contaBloco, 'ACCTID');
  if (!banco || !conta)
    throw new BadRequestException('Arquivo OFX sem os dados da conta');

  const saldoBloco =
    texto.match(/<LEDGERBAL>([\s\S]*?)<\/LEDGERBAL>/i)?.[1] ?? '';
  const saldo = tag(saldoBloco, 'BALAMT');

  const lancamentos: LancamentoOfx[] = [];
  for (const [, bloco] of texto.matchAll(/<STMTTRN>([\s\S]*?)<\/STMTTRN>/gi)) {
    const fitid = tag(bloco, 'FITID');
    const data = dataOfx(tag(bloco, 'DTPOSTED'));
    const valor = Number(tag(bloco, 'TRNAMT')?.replace(',', '.'));
    if (!fitid || !data || !Number.isFinite(valor) || valor === 0) {
      throw new BadRequestException('Arquivo OFX com lançamento incompleto');
    }
    // A Sicoob manda CHECKNUM 0 e REFNUM "Pix" quando não há número de documento.
    const documento = [tag(bloco, 'CHECKNUM'), tag(bloco, 'REFNUM')].find(
      (v) => v && /^\d+$/.test(v) && Number(v) > 0,
    );
    lancamentos.push({
      fitid,
      data,
      valor,
      historico: tag(bloco, 'MEMO'),
      descricao: tag(bloco, 'NAME'),
      documento: documento ?? null,
    });
  }

  return {
    banco,
    agencia: tag(contaBloco, 'BRANCHID') ?? '',
    conta,
    saldo:
      saldo !== null && Number.isFinite(Number(saldo)) ? Number(saldo) : null,
    saldoData: dataOfx(tag(saldoBloco, 'DTASOF')),
    lancamentos,
  };
}

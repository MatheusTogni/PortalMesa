import { IsUUID, IsInt, IsOptional, IsString, IsDateString, IsIn, IsNumber, Min } from 'class-validator';

export const TIPOS_MOVIMENTACAO = ['doacao', 'venda'] as const;
export type TipoMovimentacao = (typeof TIPOS_MOVIMENTACAO)[number];

export class CreateMovimentacaoDto {
  @IsUUID()
  pessoa_id: string;

  @IsOptional()
  @IsIn(TIPOS_MOVIMENTACAO)
  tipo?: TipoMovimentacao;

  @IsInt()
  @Min(0)
  qtd_roupas: number;

  @IsInt()
  @Min(0)
  qtd_calcados: number;

  @IsInt()
  @Min(0)
  qtd_acessorios: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  valor?: number;

  @IsOptional()
  @IsDateString()
  data_movimentacao?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

export class ElegibilidadeQueryDto {
  @IsOptional()
  @IsDateString()
  data?: string;

  @IsOptional()
  @IsUUID()
  ignorar?: string;

  @IsOptional()
  @IsIn(TIPOS_MOVIMENTACAO)
  tipo?: TipoMovimentacao;
}

export class UpdateMovimentacaoDto {
  @IsOptional()
  @IsIn(TIPOS_MOVIMENTACAO)
  tipo?: TipoMovimentacao;

  @IsOptional()
  @IsInt()
  @Min(0)
  qtd_roupas?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  qtd_calcados?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  qtd_acessorios?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  valor?: number;

  @IsOptional()
  @IsDateString()
  data_movimentacao?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

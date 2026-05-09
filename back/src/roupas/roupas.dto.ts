import { IsUUID, IsInt, IsOptional, IsString, IsDateString, Min } from 'class-validator';

export class CreateMovimentacaoDto {
  @IsUUID()
  pessoa_id: string;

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
  @IsDateString()
  data_movimentacao?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

export class UpdateMovimentacaoDto {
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
  @IsDateString()
  data_movimentacao?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

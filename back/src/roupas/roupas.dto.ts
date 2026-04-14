import { IsUUID, IsInt, IsOptional, IsString, IsDateString, IsIn, Min } from 'class-validator';

export class CreateMovimentacaoDto {
  @IsUUID()
  pessoa_id: string;

  @IsIn(['entrada', 'saida'])
  tipo: 'entrada' | 'saida';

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

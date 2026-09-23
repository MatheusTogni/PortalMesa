import { IsString, IsNotEmpty, IsOptional, IsUUID, IsIn, IsNumber, IsPositive, IsDateString, MaxLength } from 'class-validator';

export class CreateFinanceiroCategoriaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nome: string;
}

export class UpdateFinanceiroCategoriaDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nome?: string;
}

export class CreateFinanceiroLancamentoDto {
  @IsUUID()
  categoria_id: string;

  @IsIn(['entrada', 'saida'])
  tipo: 'entrada' | 'saida';

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  descricao: string;

  @IsNumber()
  @IsPositive()
  valor: number;

  @IsDateString()
  data: string;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

export class UpdateFinanceiroLancamentoDto {
  @IsOptional()
  @IsUUID()
  categoria_id?: string;

  @IsOptional()
  @IsIn(['entrada', 'saida'])
  tipo?: 'entrada' | 'saida';

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  descricao?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  valor?: number;

  @IsOptional()
  @IsDateString()
  data?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

export class FindLancamentosQueryDto {
  @IsOptional()
  @IsDateString()
  data_inicio?: string;

  @IsOptional()
  @IsDateString()
  data_fim?: string;
}

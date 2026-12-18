import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  NotEquals,
  ValidateIf,
} from 'class-validator';

export class SalvarLancamentoManualDto {
  @IsDateString()
  data: string;

  // Negativo = saída.
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Valor inválido' })
  @NotEquals(0, { message: 'O valor não pode ser zero' })
  @Min(-999999999)
  @Max(999999999)
  valor: number;

  @IsString()
  @IsNotEmpty({ message: 'Informe a descrição' })
  @MaxLength(200)
  descricao: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  historico?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  documento?: string | null;

  // Ausente ou null = sem conta do banco.
  @IsOptional()
  @IsUUID()
  conta_id?: string | null;
}

export class ListarLancamentosDto {
  @IsOptional()
  @IsDateString()
  inicio?: string;

  @IsOptional()
  @IsDateString()
  fim?: string;

  @IsOptional()
  @IsIn(['entrada', 'saida'])
  tipo?: 'entrada' | 'saida';

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  // UUID da conta ou "manual" (todos os lançamentos manuais).
  @ValidateIf((o: ListarLancamentosDto) => o.conta_id != null && o.conta_id !== 'manual')
  @IsUUID()
  conta_id?: string;

  @IsOptional()
  @IsIn(['com', 'sem'])
  nota?: 'com' | 'sem';

  @IsOptional()
  @IsString()
  @MaxLength(60)
  documento?: string;

  @IsOptional()
  @IsNumberString()
  valor_min?: string;

  @IsOptional()
  @IsNumberString()
  valor_max?: string;

  // Valores com sinal separados por vírgula: "30,-45.5".
  @IsOptional()
  @MaxLength(500)
  @Matches(/^-?\d+(\.\d{1,2})?(,-?\d+(\.\d{1,2})?)*$/, {
    message: 'excluir_valores inválido',
  })
  excluir_valores?: string;

  // Textos separados por "|".
  @IsOptional()
  @IsString()
  @MaxLength(500)
  excluir_textos?: string;
}

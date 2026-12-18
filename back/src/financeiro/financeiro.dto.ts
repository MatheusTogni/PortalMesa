import {
  IsDateString,
  IsIn,
  IsNumberString,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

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

  @IsOptional()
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

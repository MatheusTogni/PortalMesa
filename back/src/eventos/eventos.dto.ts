import { Type } from 'class-transformer';
import {
  IsString, IsNotEmpty, IsOptional, MaxLength, IsBoolean, IsArray, IsUUID, IsDateString, IsIn,
  IsInt, IsNumber, Min, Max, NotEquals, ValidateNested, ArrayNotEmpty, ArrayMaxSize,
} from 'class-validator';

export class SalvarProdutoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  valor: number;

  @IsIn(['comida', 'bebida'])
  tipo: 'comida' | 'bebida';

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}

export class SalvarEventoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome: string;

  @IsDateString()
  data: string;

  @IsOptional()
  @IsBoolean()
  aberto?: boolean;
}

export class SituacaoEventoDto {
  @IsBoolean()
  aberto: boolean;
}

export class ItemLancamentoDto {
  @IsUUID()
  produto_id: string;

  @IsInt()
  @Min(1)
  @Max(999)
  quantidade: number;
}

export class RegistrarLancamentoDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => ItemLancamentoDto)
  itens: ItemLancamentoDto[];
}

// Correção feita pelo admin: positivo soma, negativo retira.
export class AjusteDto {
  @IsUUID()
  produto_id: string;

  @IsInt()
  @NotEquals(0)
  @Min(-999)
  @Max(999)
  quantidade: number;
}

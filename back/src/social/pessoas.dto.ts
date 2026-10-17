import { Type } from 'class-transformer';
import {
  IsString, IsNotEmpty, IsOptional, IsInt, IsUUID, Min, MaxLength, IsDateString,
  IsIn, IsBoolean, IsNumber, IsArray, ValidateNested, ArrayMaxSize,
} from 'class-validator';

export const ESTADOS_CIVIS = ['solteiro', 'casado', 'uniao_estavel', 'separado', 'viuvo'] as const;
export const FAIXAS_RENDA = ['ate_500', '500_1000', '1000_1500', '1500_2000', '2000_3000', 'acima_3000'] as const;

// Filho é uma pessoa (soc_pessoas) ligada ao responsável por soc_pessoas_responsaveis.
// Com `id`, atualiza/vincula a pessoa existente; sem `id`, cria uma nova.
export class FilhoDto {
  @IsOptional()
  @IsUUID()
  id?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nome: string;

  @IsOptional()
  @IsDateString()
  data_nascimento?: string | null;

  @IsOptional()
  @IsUUID()
  escola_id?: string | null;

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  oficina_ids?: string[];
}

// PUT substitui a ficha inteira: campos ausentes/null são gravados como NULL.
export class SalvarPessoaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nome: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefone?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  endereco?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  bairro?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  qtd_filhos?: number;

  @IsOptional()
  @IsDateString()
  data_nascimento?: string | null;

  @IsOptional()
  @IsIn(ESTADOS_CIVIS)
  estado_civil?: string | null;

  @IsOptional()
  @IsUUID()
  escola_id?: string | null;

  @IsOptional()
  @IsBoolean()
  trabalha?: boolean | null;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  local_trabalho?: string | null;

  @IsOptional()
  @IsIn(FAIXAS_RENDA)
  faixa_renda?: string | null;

  @IsOptional()
  @IsDateString()
  desempregado_desde?: string | null;

  @IsOptional()
  @IsBoolean()
  procura_emprego?: boolean | null;

  @IsOptional()
  @IsUUID()
  area_emprego_id?: string | null;

  @IsOptional()
  @IsBoolean()
  participa_oficina?: boolean | null;

  @IsOptional()
  @IsBoolean()
  recebe_auxilio?: boolean | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  credito_brecho?: number | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => FilhoDto)
  filhos?: FilhoDto[];

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  oficina_ids?: string[];

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  auxilio_ids?: string[];
}

export class CheckDuplicateDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nome?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefone?: string;

  @IsOptional()
  @IsUUID()
  excludeId?: string;
}

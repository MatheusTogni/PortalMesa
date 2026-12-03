import { Type } from 'class-transformer';
import {
  IsString, IsNotEmpty, IsOptional, MaxLength, IsBoolean, IsArray, IsUUID, IsDateString,
  ValidateNested, ArrayMaxSize,
} from 'class-validator';

export class SalvarOficinaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descricao?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  dias_horario?: string | null;

  @IsOptional()
  @IsBoolean()
  ativa?: boolean;

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  professor_ids?: string[];
}

// Exatamente um dos dois (validado no service).
export class InscreverDto {
  @IsOptional()
  @IsUUID()
  crianca_id?: string;

  @IsOptional()
  @IsUUID()
  pessoa_id?: string;
}

export class DataQueryDto {
  @IsDateString()
  data: string;
}

export class FrequenciaQueryDto {
  @IsUUID()
  oficina_id: string;

  @IsDateString()
  inicio: string;

  @IsDateString()
  fim: string;
}

export class PresencaDto {
  @IsUUID()
  inscricao_id: string;

  @IsBoolean()
  presente: boolean;
}

export class SalvarChamadaDto {
  @IsDateString()
  data: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  observacao?: string | null;

  @IsArray()
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => PresencaDto)
  presencas: PresencaDto[];
}

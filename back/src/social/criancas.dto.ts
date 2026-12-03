import {
  IsString, IsNotEmpty, IsOptional, IsUUID, MaxLength, IsDateString, IsArray, ArrayMaxSize,
} from 'class-validator';

// PUT substitui o cadastro inteiro. É preciso ter ao menos um responsável com ficha
// (responsavel_ids) ou o nome do responsável (responsavel_nome) — validado no service.
export class SalvarCriancaDto {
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
  @IsString()
  @MaxLength(150)
  responsavel_nome?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  responsavel_telefone?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  observacoes?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @IsUUID('all', { each: true })
  responsavel_ids?: string[];

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  oficina_ids?: string[];
}

import { IsString, IsNotEmpty, IsOptional, IsUUID, IsDateString, IsBoolean, IsArray, IsIn } from 'class-validator';

export class CreateAtividadeDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  @IsIn(['esportes', 'artes'])
  modulo: string;

  @IsOptional()
  @IsString()
  descricao?: string;

  @IsOptional()
  @IsString()
  local?: string;

  @IsOptional()
  @IsString()
  horario?: string;
}

export class UpdateAtividadeDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  @IsOptional()
  @IsString()
  descricao?: string;

  @IsOptional()
  @IsString()
  local?: string;

  @IsOptional()
  @IsString()
  horario?: string;

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}

export class CreateAlunoDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsOptional()
  @IsString()
  telefone?: string;

  @IsOptional()
  @IsString()
  endereco?: string;

  @IsOptional()
  @IsString()
  bairro?: string;

  @IsOptional()
  @IsString()
  data_nascimento?: string;

  @IsOptional()
  @IsString()
  responsavel?: string;

  @IsOptional()
  @IsString()
  telefone_responsavel?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

export class UpdateAlunoDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  @IsOptional()
  @IsString()
  telefone?: string;

  @IsOptional()
  @IsString()
  endereco?: string;

  @IsOptional()
  @IsString()
  bairro?: string;

  @IsOptional()
  @IsString()
  data_nascimento?: string;

  @IsOptional()
  @IsString()
  responsavel?: string;

  @IsOptional()
  @IsString()
  telefone_responsavel?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}

export class VincularAlunoAtividadeDto {
  @IsUUID()
  aluno_id: string;

  @IsUUID()
  atividade_id: string;
}

export class CreateChamadaDto {
  @IsUUID()
  atividade_id: string;

  @IsOptional()
  @IsDateString()
  data_aula?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;

  @IsArray()
  @IsUUID(undefined, { each: true })
  alunos_presentes: string[];
}

export class UpdateChamadaDto {
  @IsOptional()
  @IsDateString()
  data_aula?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;

  @IsOptional()
  @IsArray()
  @IsUUID(undefined, { each: true })
  alunos_presentes?: string[];
}

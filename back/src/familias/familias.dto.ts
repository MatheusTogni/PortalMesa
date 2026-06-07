import { IsString, IsNotEmpty, IsOptional, IsUUID, MaxLength } from 'class-validator';

export class CreateFamiliaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nome: string;
}

export class UpdateFamiliaDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nome?: string;
}

export class VincularMembroDto {
  @IsUUID()
  id: string;

  @IsString()
  @IsNotEmpty()
  tipo: string; // 'pessoa' | 'aluno'
}

export class BuscaMembroDto {
  @IsOptional()
  @IsString()
  search?: string;
}

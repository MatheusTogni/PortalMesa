import { IsString, IsNotEmpty, IsOptional, IsIn, IsArray, ArrayNotEmpty, MinLength, MaxLength } from 'class-validator';

const MODULOS = ['roupas', 'social', 'oficinas', 'eventos', 'admin', 'financeiro_leitura'];

export class CreateUsuarioDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  login: string;

  @IsString()
  @MinLength(6)
  senha: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsIn(MODULOS, { each: true })
  modulos: string[];
}

export class UpdateUsuarioDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  login?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsIn(MODULOS, { each: true })
  modulos?: string[];
}

export class UpdateSenhaDto {
  @IsString()
  @MinLength(6)
  senha: string;
}

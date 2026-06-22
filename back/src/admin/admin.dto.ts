import { IsString, IsNotEmpty, IsOptional, IsIn, MinLength, MaxLength } from 'class-validator';

const MODULOS = ['roupas', 'esportes', 'artes', 'familias', 'admin'];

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

  @IsIn(MODULOS)
  modulo: string;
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
  @IsIn(MODULOS)
  modulo?: string;
}

export class UpdateSenhaDto {
  @IsString()
  @MinLength(6)
  senha: string;
}

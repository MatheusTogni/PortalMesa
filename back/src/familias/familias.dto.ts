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
}

export class BuscaMembroDto {
  @IsOptional()
  @IsString()
  search?: string;
}

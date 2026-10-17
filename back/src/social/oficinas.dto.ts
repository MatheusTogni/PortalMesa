import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

export class SalvarOficinaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descricao?: string | null;
}

export class CreateItemCadastroDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome: string;
}

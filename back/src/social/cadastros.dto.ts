import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class SalvarItemCadastroDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome: string;
}

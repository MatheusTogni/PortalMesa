import { IsUUID, IsDateString, IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

export class CreateVisitaDto {
  @IsUUID()
  pessoa_id: string;

  @IsDateString()
  data_hora: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  relato: string;
}

export class UpdateVisitaDto {
  @IsOptional()
  @IsDateString()
  data_hora?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  relato?: string;
}

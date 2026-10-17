import { IsIn } from 'class-validator';

export const TIPOS_DOCUMENTO: string[] = ['rg_cpf', 'comprovante_residencia', 'outro'];

export class UploadDocumentoDto {
  @IsIn(TIPOS_DOCUMENTO)
  tipo: string;
}

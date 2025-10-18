import { IsBoolean, IsString } from 'class-validator';

export class GetEncryptDataDTO {
  @IsString()
  data1: string;
  @IsString()
  data2: string;
}

export class GetDecryptDataDTO {
  @IsString()
  payload: string;
}

export class GetEncryptDTO {
  @IsBoolean()
  successful: boolean;
  @IsString()
  error_code: string;
  data: GetEncryptDataDTO | null;
}

export class GetDecryptDTO {
  @IsBoolean()
  successful: boolean;
  @IsString()
  error_code: string;
  data: GetDecryptDataDTO | null;
}

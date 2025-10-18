import { IsBoolean, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetEncryptDataDTO {
  @ApiProperty({ description: 'RSA encrypted AES key (base64)' })
  @IsString()
  data1: string;
  @ApiProperty({ description: 'AES encrypted payload (base64)' })
  @IsString()
  data2: string;
}

export class GetDecryptDataDTO {
  @ApiProperty({ description: 'Decrypted plaintext payload' })
  @IsString()
  payload: string;
}

export class GetEncryptDTO {
  @ApiProperty({ description: 'Whether the encryption succeeded' })
  @IsBoolean()
  successful: boolean;
  @ApiProperty({ description: 'Error identifier (empty string on success)' })
  @IsString()
  error_code: string;
  @ApiProperty({
    description: 'Encrypted data; null if unsuccessful',
    type: () => GetEncryptDataDTO,
    nullable: true,
  })
  data: GetEncryptDataDTO | null;
}

export class GetDecryptDTO {
  @ApiProperty({ description: 'Whether the decryption succeeded' })
  @IsBoolean()
  successful: boolean;
  @ApiProperty({ description: 'Error identifier (empty string on success)' })
  @IsString()
  error_code: string;
  @ApiProperty({
    description: 'Decrypted data; null if unsuccessful',
    type: () => GetDecryptDataDTO,
    nullable: true,
  })
  data: GetDecryptDataDTO | null;
}

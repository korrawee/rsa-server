import { IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetEncryptDataInput {
  @ApiProperty({
    description: 'Plaintext to encrypt',
    minLength: 0,
    maxLength: 2000,
    example: 'hello world',
  })
  @IsString()
  @Length(0, 2000)
  payload: string;
}

export class GetDecryptDataInput {
  @ApiProperty({
    description: 'RSA encrypted AES key returned in data1',
    example: 'Base64String==',
  })
  @IsString()
  data1: string;
  @ApiProperty({
    description: 'AES encrypted payload (IV + ciphertext) returned in data2',
    example: 'Base64String==',
  })
  @IsString()
  data2: string;
}

import { Body, Controller, Post } from '@nestjs/common';
import { EncryptionService } from './encryption.service';
import { GetEncryptDTO, GetDecryptDTO } from './encryption.dto';
import { GetEncryptDataInput, GetDecryptDataInput } from './encryption.input';

@Controller('')
export class EncryptionController {
  constructor(private encryptionService: EncryptionService) {}

  @Post('get-encrypt-data')
  getEncryptData(@Body() payload: GetEncryptDataInput): GetEncryptDTO {
    return this.encryptionService.encrypt(payload);
  }
  @Post('get-decrypt-data')
  getDecryptData(@Body() payload: GetDecryptDataInput): GetDecryptDTO {
    return this.encryptionService.decrypt(payload);
  }
}

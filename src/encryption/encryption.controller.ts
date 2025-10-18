import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EncryptionService } from './encryption.service';
import { GetEncryptDTO, GetDecryptDTO } from './encryption.dto';
import { GetEncryptDataInput, GetDecryptDataInput } from './encryption.input';

@ApiTags('encryption')
@Controller()
export class EncryptionController {
  constructor(private encryptionService: EncryptionService) {}

  @Post('get-encrypt-data')
  @ApiOperation({
    summary: 'Encrypt plaintext payload using hybrid RSA/AES scheme',
  })
  @ApiBody({ type: GetEncryptDataInput })
  @ApiOkResponse({ type: GetEncryptDTO })
  getEncryptData(@Body() payload: GetEncryptDataInput): GetEncryptDTO {
    return this.encryptionService.encrypt(payload);
  }
  @Post('get-decrypt-data')
  @ApiOperation({ summary: 'Decrypt response returned from get-encrypt-data' })
  @ApiBody({ type: GetDecryptDataInput })
  @ApiOkResponse({ type: GetDecryptDTO })
  getDecryptData(@Body() payload: GetDecryptDataInput): GetDecryptDTO {
    return this.encryptionService.decrypt(payload);
  }
}

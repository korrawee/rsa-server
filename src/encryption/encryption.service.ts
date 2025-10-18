import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createCipheriv,
  createDecipheriv,
  privateEncrypt,
  publicDecrypt,
  randomBytes,
} from 'crypto';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { GetDecryptDataInput, GetEncryptDataInput } from './encryption.input';
import { GetDecryptDTO, GetEncryptDTO } from './encryption.dto';

@Injectable()
export class EncryptionService {
  private readonly AES_ALGORITHM = 'aes-256-cbc';
  private readonly AES_KEY_LENGTH = 32;
  private readonly IV_LENGTH = 16;
  private readonly keyCache = new Map<
    'PRIVATE_KEY_PATH' | 'PUBLIC_KEY_PATH',
    string | null
  >();

  constructor(private readonly configService: ConfigService) {}

  private loadKeyFromConfig(
    envName: 'PRIVATE_KEY_PATH' | 'PUBLIC_KEY_PATH',
  ): string | null {
    if (this.keyCache.has(envName)) {
      return this.keyCache.get(envName) ?? null;
    }

    const configuredPath = this.configService.get<string>(envName);
    if (!configuredPath) {
      this.keyCache.set(envName, null);
      return null;
    }

    try {
      const absolutePath = resolve(process.cwd(), configuredPath);
      const key = readFileSync(absolutePath, 'utf8');
      this.keyCache.set(envName, key);
      return key;
    } catch {
      this.keyCache.set(envName, null);
      return null;
    }
  }

  private get rsaPrivateKey(): string | null {
    return this.loadKeyFromConfig('PRIVATE_KEY_PATH');
  }

  private get publicKey(): string | null {
    return this.loadKeyFromConfig('PUBLIC_KEY_PATH');
  }

  encrypt(input: GetEncryptDataInput): GetEncryptDTO {
    if (
      !input ||
      typeof input.payload !== 'string' ||
      input.payload.length > 2000
    ) {
      return {
        successful: false,
        error_code: 'payload_invalid',
        data: null,
      };
    }

    const rsaPrivateKey = this.rsaPrivateKey;
    if (!rsaPrivateKey) {
      return {
        successful: false,
        error_code: 'private_key_missing',
        data: null,
      };
    }

    try {
      const aesKey = randomBytes(this.AES_KEY_LENGTH);
      const iv = randomBytes(this.IV_LENGTH);

      const cipher = createCipheriv(this.AES_ALGORITHM, aesKey, iv);
      const encryptedPayload = Buffer.concat([
        cipher.update(input.payload, 'utf8'),
        cipher.final(),
      ]);
      const data2 = Buffer.concat([iv, encryptedPayload]).toString('base64');
      const data1 = privateEncrypt(rsaPrivateKey, aesKey).toString('base64');

      return {
        successful: true,
        error_code: '',
        data: {
          data1,
          data2,
        },
      };
    } catch {
      return {
        successful: false,
        error_code: 'encryption_failed',
        data: null,
      };
    }
  }

  decrypt(input: GetDecryptDataInput): GetDecryptDTO {
    if (
      !input ||
      typeof input.data1 !== 'string' ||
      typeof input.data2 !== 'string' ||
      input.data1.length === 0 ||
      input.data2.length === 0
    ) {
      return {
        successful: false,
        error_code: 'payload_invalid',
        data: null,
      };
    }

    const publicKey = this.publicKey;
    if (!publicKey) {
      return {
        successful: false,
        error_code: 'public_key_missing',
        data: null,
      };
    }

    try {
      const aesKeyBuffer = publicDecrypt(
        publicKey,
        Buffer.from(input.data1, 'base64'),
      );
      if (aesKeyBuffer.length !== this.AES_KEY_LENGTH) {
        throw new Error('Invalid AES key length');
      }

      const encryptedDataBuffer = Buffer.from(input.data2, 'base64');
      if (encryptedDataBuffer.length <= this.IV_LENGTH) {
        throw new Error('Encrypted payload too short');
      }

      const iv = encryptedDataBuffer.subarray(0, this.IV_LENGTH);
      const cipherText = encryptedDataBuffer.subarray(this.IV_LENGTH);

      const decipher = createDecipheriv(this.AES_ALGORITHM, aesKeyBuffer, iv);
      const decryptedPayload = Buffer.concat([
        decipher.update(cipherText),
        decipher.final(),
      ]).toString('utf8');

      return {
        successful: true,
        error_code: '',
        data: {
          payload: decryptedPayload,
        },
      };
    } catch {
      return {
        successful: false,
        error_code: 'decryption_failed',
        data: null,
      };
    }
  }
}

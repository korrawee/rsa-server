import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { EncryptionService } from './encryption.service';

describe('EncryptionService', () => {
  let service: EncryptionService;
  const configServiceMock = {
    get: jest.fn((key: string) => {
      if (key === 'PRIVATE_KEY_PATH') {
        return 'keys/private.pem';
      }
      if (key === 'PUBLIC_KEY_PATH') {
        return 'keys/public.pem';
      }
      return undefined;
    }),
  };

  beforeEach(async () => {
    configServiceMock.get.mockClear();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EncryptionService,
        { provide: ConfigService, useValue: configServiceMock },
      ],
    }).compile();

    service = module.get<EncryptionService>(EncryptionService);
  });

  describe('encrypt', () => {
    it('returns payload_invalid when payload is missing', () => {
      const result = service.encrypt({} as any);

      expect(result.successful).toBe(false);
      expect(result.error_code).toBe('payload_invalid');
      expect(result.data).toBeNull();
    });

    it('returns payload_invalid when payload exceeds 2000 characters', () => {
      const longPayload = 'a'.repeat(2001);
      const result = service.encrypt({ payload: longPayload });

      expect(result.successful).toBe(false);
      expect(result.error_code).toBe('payload_invalid');
      expect(result.data).toBeNull();
    });

    it('produces encrypted data when payload is valid', () => {
      const payload = 'valid payload';
      const result = service.encrypt({ payload });

      expect(result.successful).toBe(true);
      expect(result.error_code).toBe('');
      expect(result.data).not.toBeNull();
      expect(result.data?.data1).toBeDefined();
      expect(result.data?.data2).toBeDefined();

      // Should be valid base64 strings
      expect(() => Buffer.from(result.data!.data1, 'base64')).not.toThrow();
      expect(() => Buffer.from(result.data!.data2, 'base64')).not.toThrow();
    });
  });

  describe('decrypt', () => {
    it('returns payload_invalid when data is missing', () => {
      const result = service.decrypt({ data1: '', data2: '' } as any);

      expect(result.successful).toBe(false);
      expect(result.error_code).toBe('payload_invalid');
      expect(result.data).toBeNull();
    });

    it('decrypts payload previously encrypted by the service', () => {
      const payload = 'plain text payload';
      const encrypted = service.encrypt({ payload });

      expect(encrypted.data).not.toBeNull();

      const result = service.decrypt({
        data1: encrypted.data!.data1,
        data2: encrypted.data!.data2,
      });

      expect(result.successful).toBe(true);
      expect(result.error_code).toBe('');
      expect(result.data?.payload).toBe(payload);
    });

    it('returns decryption_failed when decryption throws', () => {
      const iv = Buffer.alloc(16, 0);
      const bogusCipher = Buffer.concat([
        iv,
        Buffer.from('ciphertext'),
      ]).toString('base64');

      const result = service.decrypt({
        data1: Buffer.from('bogus').toString('base64'),
        data2: bogusCipher,
      });

      expect(result.successful).toBe(false);
      expect(result.error_code).toBe('decryption_failed');
      expect(result.data).toBeNull();
    });
  });
});

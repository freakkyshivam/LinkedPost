import { describe, it, expect, vi } from 'vitest';

// Mock external dependencies that the 2FA service uses
vi.mock('otplib', () => ({
  generateSecret: vi.fn(() => 'MOCK_SECRET_BASE32'),
  generateURI: vi.fn(({ issuer, label, secret }: any) =>
    `otpauth://totp/${issuer ?? 'LinkedPost'}:${label}?secret=${secret}&issuer=${issuer ?? 'LinkedPost'}`,
  ),
  verify: vi.fn(async ({ secret, token }: any) => ({
    valid: token === 'VALID_TOKEN',
  })),
}));

vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn(async (uri: string) => `data:image/png;base64,MOCK_QR_${uri}`),
  },
}));

import {
  generateTwoFactorSecret,
  verifyTwoFactorToken,
  generateBackupCode,
} from '../../src/modules/auth/services/twoFa.service.js';

describe('twoFa.service', () => {
  // ─── generateTwoFactorSecret ───────────────────────────────
  describe('generateTwoFactorSecret', () => {
    it('should return a secret string', async () => {
      const result = await generateTwoFactorSecret('user@example.com');
      expect(result.secret).toBe('MOCK_SECRET_BASE32');
    });

    it('should return a QR code data URL', async () => {
      const result = await generateTwoFactorSecret('user@example.com');
      expect(result.qrCodeUrl).toContain('data:image/png;base64,');
    });

    it('should include the email in the OTP URI', async () => {
      const result = await generateTwoFactorSecret('alice@test.com');
      // The QR mock embeds the URI, which should contain the email label
      expect(result.qrCodeUrl).toContain('alice@test.com');
    });

    it('should include "LinkedPost" as the issuer', async () => {
      const result = await generateTwoFactorSecret('user@example.com');
      expect(result.qrCodeUrl).toContain('LinkedPost');
    });
  });

  // ─── verifyTwoFactorToken ─────────────────────────────────
  describe('verifyTwoFactorToken', () => {
    it('should return true for a valid token', async () => {
      const result = await verifyTwoFactorToken('any-secret', 'VALID_TOKEN');
      expect(result).toBe(true);
    });

    it('should return false for an invalid token', async () => {
      const result = await verifyTwoFactorToken('any-secret', 'BAD_TOKEN');
      expect(result).toBe(false);
    });
  });

  // ─── generateBackupCode ────────────────────────────────────
  describe('generateBackupCode', () => {
    it('should return a string in XXXX-XXXX-XXXX format', () => {
      const code = generateBackupCode();
      expect(code).toMatch(/^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
    });

    it('should produce 12 hex characters (excluding dashes)', () => {
      const code = generateBackupCode();
      const raw = code.replace(/-/g, '');
      expect(raw).toHaveLength(12);
    });

    it('should produce unique values across calls', () => {
      const codes = new Set(Array.from({ length: 50 }, () => generateBackupCode()));
      expect(codes.size).toBe(50);
    });
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import jwt from 'jsonwebtoken';

// ── Mocks ────────────────────────────────────────────────────────
// Mock the env module so we don't need real env vars
vi.mock('../../src/config/env.js', () => ({
  env: {
    JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET!,
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET!,
    JWT_ACCESS_SECRET_EXPIRY: '15m',
    JWT_REFRESH_SECRET_EXPIRY: '30d',
    NODE_ENV: 'test',
  },
}));

// Mock db so module-level imports don't blow up
vi.mock('../../src/db/db.js', () => ({
  default: {
    select: () => ({ from: () => ({ where: async () => [] }) }),
    insert: () => ({ values: () => ({ returning: async () => [] }) }),
  },
}));
vi.mock('../../src/db/index.js', () => ({
  users: {},
  sessions: {},
}));

import {
  generateAccessToken,
  generateRefreshToken,
  generateSid,
  saveCookies,
} from '../../src/modules/auth/utils/auth.utils.js';

// ── Tests ────────────────────────────────────────────────────────

describe('Auth Utils', () => {
  // ─── generateAccessToken ────────────────────────────────────
  describe('generateAccessToken', () => {
    it('should return a valid JWT string', () => {
      const token = generateAccessToken('user-123', 'test@example.com');
      expect(token).toBeTypeOf('string');
      expect(token.split('.')).toHaveLength(3); // header.payload.signature
    });

    it('should embed id and email in the payload', () => {
      const token = generateAccessToken('user-123', 'test@example.com');
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as jwt.JwtPayload;

      expect(decoded.id).toBe('user-123');
      expect(decoded.email).toBe('test@example.com');
    });

    it('should set an expiration claim', () => {
      const token = generateAccessToken('user-123', 'test@example.com');
      const decoded = jwt.decode(token) as jwt.JwtPayload;

      expect(decoded.exp).toBeDefined();
      expect(decoded.exp).toBeGreaterThan(decoded.iat!);
    });

    it('should be verifiable with the correct secret', () => {
      const token = generateAccessToken('user-123', 'test@example.com');
      expect(() =>
        jwt.verify(token, process.env.JWT_ACCESS_SECRET!),
      ).not.toThrow();
    });

    it('should fail verification with the wrong secret', () => {
      const token = generateAccessToken('user-123', 'test@example.com');
      expect(() => jwt.verify(token, 'wrong-secret')).toThrow();
    });
  });

  // ─── generateRefreshToken ──────────────────────────────────
  describe('generateRefreshToken', () => {
    it('should return a valid JWT string', () => {
      const token = generateRefreshToken('user-456');
      expect(token).toBeTypeOf('string');
      expect(token.split('.')).toHaveLength(3);
    });

    it('should embed only the id in the payload', () => {
      const token = generateRefreshToken('user-456');
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as jwt.JwtPayload;

      expect(decoded.id).toBe('user-456');
      expect(decoded.email).toBeUndefined();
    });

    it('should set an expiration claim', () => {
      const token = generateRefreshToken('user-456');
      const decoded = jwt.decode(token) as jwt.JwtPayload;

      expect(decoded.exp).toBeDefined();
    });

    it('should be verifiable with the refresh secret', () => {
      const token = generateRefreshToken('user-456');
      expect(() =>
        jwt.verify(token, process.env.JWT_REFRESH_SECRET!),
      ).not.toThrow();
    });

    it('should NOT be verifiable with the access secret', () => {
      const token = generateRefreshToken('user-456');
      expect(() =>
        jwt.verify(token, process.env.JWT_ACCESS_SECRET!),
      ).toThrow();
    });
  });

  // ─── generateSid ───────────────────────────────────────────
  describe('generateSid', () => {
    it('should return a 64-character hex string (32 bytes)', () => {
      const sid = generateSid();
      expect(sid).toMatch(/^[0-9a-f]{64}$/);
    });

    it('should produce unique values on each call', () => {
      const sid1 = generateSid();
      const sid2 = generateSid();
      expect(sid1).not.toBe(sid2);
    });
  });

  // ─── saveCookies ───────────────────────────────────────────
  describe('saveCookies', () => {
    let mockReq: any;
    let mockRes: any;

    beforeEach(() => {
      mockReq = {};
      mockRes = {
        cookie: vi.fn(),
      };
    });

    it('should set access_token cookie', async () => {
      await saveCookies(mockReq, mockRes, 'test-access-token', 'test-sid');

      expect(mockRes.cookie).toHaveBeenCalledWith(
        'access_token',
        'test-access-token',
        expect.objectContaining({
          httpOnly: false,
          maxAge: 15 * 60 * 1000,
        }),
      );
    });

    it('should set sid cookie as httpOnly', async () => {
      await saveCookies(mockReq, mockRes, 'test-access-token', 'test-sid');

      expect(mockRes.cookie).toHaveBeenCalledWith(
        'sid',
        'test-sid',
        expect.objectContaining({
          httpOnly: true,
          maxAge: 30 * 24 * 60 * 60 * 1000,
        }),
      );
    });

    it('should set both cookies (2 calls total)', async () => {
      await saveCookies(mockReq, mockRes, 'tok', 'sid');
      expect(mockRes.cookie).toHaveBeenCalledTimes(2);
    });

    it('should not throw when res.cookie throws', async () => {
      mockRes.cookie = vi.fn().mockImplementation(() => {
        throw new Error('cookie error');
      });

      // saveCookies catches internally – should not propagate
      await expect(
        saveCookies(mockReq, mockRes, 'tok', 'sid'),
      ).resolves.not.toThrow();
    });
  });
});

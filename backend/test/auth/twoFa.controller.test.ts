import { describe, it, expect, vi, beforeEach } from 'vitest';
import jwt from 'jsonwebtoken';
import request from 'supertest';

// ── Mock state ──────────────────────────────────────────────────
let mockDbResults: Record<string, any[]> = {};
const mockTwoFa = {
  user_id: 'user-1',
  twoFactorEnabled: true,
  twoFactorSecret: 'TOTP_SECRET',
};

const mockUser = {
  id: 'user-1',
  name: 'Test User',
  email: 'test@example.com',
  avatar: null,
  created_at: new Date(),
  updated_at: new Date(),
};

const mockSession = {
  sid: 'valid-sid',
  user_id: 'user-1',
  refresh_token: 'rt',
  expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  user_agent: 'test',
  ip: '127.0.0.1',
  created_at: new Date(),
};

const mockPasswordRow = {
  user_id: 'user-1',
  hashPassword: '$argon2-hash',
};

// ── Mocks ────────────────────────────────────────────────────────
vi.mock('../../src/db/db.js', () => ({
  default: {
    select: vi.fn(() => ({
      from: vi.fn((table: any) => ({
        where: vi.fn(async () => mockDbResults[table?.__name] ?? []),
        limit: vi.fn(async () => mockDbResults[table?.__name] ?? []),
        leftJoin: vi.fn(() => ({
          where: vi.fn(async () => []),
        })),
      })),
    })),
    insert: vi.fn(() => ({
      values: vi.fn(() => ({
        returning: vi.fn(async () => [mockSession]),
        onConflictDoUpdate: vi.fn(async () => {}),
      })),
    })),
    delete: vi.fn(() => ({
      where: vi.fn(async () => {}),
    })),
    update: vi.fn(() => ({
      set: vi.fn(() => ({
        where: vi.fn(async () => {}),
      })),
    })),
    transaction: vi.fn(async (fn: any) =>
      fn({
        insert: () => ({
          values: () => ({ onConflictDoUpdate: async () => {} }),
        }),
        update: () => ({ set: () => ({ where: async () => {} }) }),
        delete: () => ({ where: async () => {} }),
      }),
    ),
  },
}));

vi.mock('../../src/db/index.js', () => ({
  users: { __name: 'users' },
  sessions: { __name: 'sessions' },
  user_password: { __name: 'user_password' },
  two_fa_schema: { __name: 'two_fa_schema' },
  google_oauth_token: { __name: 'google_oauth_token' },
  linkedin_oauth_token: { __name: 'linkedin_oauth_token' },
  linkedinTokens: { __name: 'linkedinTokens' },
  backupCodesTable: { __name: 'backupCodesTable' },
}));

vi.mock('argon2', () => ({
  default: {
    verify: vi.fn(async (hash: string, password: string) => password === 'correct-password'),
    hash: vi.fn(async (pw: string) => `hashed:${pw}`),
  },
}));

vi.mock('../../src/config/redis.js', () => ({
  default: {
    get: vi.fn(async () => null),
    set: vi.fn(async () => 'OK'),
    del: vi.fn(async () => 1),
  },
}));

vi.mock('../../src/modules/notifications/queue/v1/queue.js', () => ({
  emailQueue: { add: vi.fn(async () => {}) },
}));
vi.mock('../../src/modules/notifications/queue/v2/queue.js', () => ({
  emailQueueV2: { add: vi.fn(async () => {}) },
}));
vi.mock('../../src/modules/notifications/queue/v2/worker.js', () => ({
  type: {} as any,
}));

vi.mock('../../src/shared/rateLimit/auth-rate-limit.js', () => ({
  authRateLimit: (_req: any, _res: any, next: any) => next(),
  loginRateLimit: (_req: any, _res: any, next: any) => next(),
  otpRateLimit: (_req: any, _res: any, next: any) => next(),
  generalAuthRateLimit: (_req: any, _res: any, next: any) => next(),
}));

vi.mock('../../src/modules/automation/schedular/v2/draft_generation_cron.js', () => ({
  startDraftGenerationCron: vi.fn(),
}));
vi.mock('../../src/modules/automation/schedular/v2/auto_publish_cron.js', () => ({
  startAutoPublishCron: vi.fn(),
}));
vi.mock('../../src/modules/automation/schedular/v2/scheduled_publish_cron.js', () => ({
  startScheduledPublishCron: vi.fn(),
}));
vi.mock('../../src/modules/automation/schedular/v1/schedular.service.js', () => ({
  startSchedular: vi.fn(),
}));
vi.mock('../../src/modules/automation/queue/v1/worker.js', () => ({}));
vi.mock('../../src/modules/notifications/queue/v1/worker.js', () => ({}));
vi.mock('../../src/modules/automation/queue/v2/draft/draft.worker.js', () => ({}));
vi.mock('../../src/modules/automation/queue/v2/auto-publish/auto.publish.worker.js', () => ({}));

vi.mock('../../src/modules/auth/strategies/google.strategy.js', () => ({
  oauthClient: {
    generateAuthUrl: vi.fn(() => 'https://accounts.google.com/o/oauth2/auth?fake=1'),
    getToken: vi.fn(async () => ({ tokens: {} })),
    setCredentials: vi.fn(),
  },
  scopes: ['openid', 'profile', 'email'],
  getGoogleUser: vi.fn(async () => ({ id: 'g1', email: 'test@example.com', name: 'G User' })),
}));

vi.mock('../../src/shared/utils/encrypt-decrypt-key.js', () => ({
  encrypt: vi.fn((v: string) => `enc:${v}`),
  decrypt: vi.fn((v: string) => v.replace('enc:', '')),
}));

// Mock otplib for 2FA verification
vi.mock('otplib', () => ({
  verify: vi.fn(({ secret, token }: any) => ({
    valid: token === 'VALID_TOTP',
  })),
  generateSecret: vi.fn(() => 'MOCK_SECRET'),
  generateURI: vi.fn(() => 'otpauth://totp/LinkedPost:test?secret=MOCK'),
}));

vi.mock('qrcode', () => ({
  default: { toDataURL: vi.fn(async () => 'data:image/png;base64,QR') },
}));

import app from '../../src/app.js';

// ── Tests ────────────────────────────────────────────────────────

describe('V2 2FA Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDbResults = {};
  });

  // ─── POST /api/v2/auth/2fa/setup ────────────────────────────
  describe('POST /api/v2/auth/2fa/setup', () => {
    it('should return 401 when no access token is provided', async () => {
      const res = await request(app)
        .post('/api/v2/auth/2fa/setup');

      expect(res.status).toBe(401);
    });

    it('should return 401 when access token is invalid', async () => {
      const res = await request(app)
        .post('/api/v2/auth/2fa/setup')
        .set('Cookie', ['access_token=bad-token', 'sid=some-sid']);

      expect(res.status).toBe(401);
    });

    it('should return 400 when 2FA is already enabled', async () => {
      const token = jwt.sign(
        { id: 'user-1', email: 'test@example.com' },
        process.env.JWT_ACCESS_SECRET!,
        { expiresIn: '1h' },
      );

      mockDbResults = {
        sessions: [mockSession],
        users: [mockUser],
        two_fa_schema: [mockTwoFa],
      };

      const res = await request(app)
        .post('/api/v2/auth/2fa/setup')
        .set('Cookie', [`access_token=${token}`, `sid=${mockSession.sid}`]);

      expect(res.status).toBe(400);
      expect(res.body.msg).toContain('already enabled');
    });
  });

  // ─── POST /api/v2/auth/2fa/setup/verify ─────────────────────
  describe('POST /api/v2/auth/2fa/setup/verify', () => {
    it('should return 401 when not authenticated', async () => {
      const res = await request(app)
        .post('/api/v2/auth/2fa/setup/verify')
        .send({ token: '123456' });

      expect(res.status).toBe(401);
    });

    it('should return 400 when token is missing in body', async () => {
      const token = jwt.sign(
        { id: 'user-1', email: 'test@example.com' },
        process.env.JWT_ACCESS_SECRET!,
        { expiresIn: '1h' },
      );

      mockDbResults = {
        sessions: [mockSession],
      };

      const res = await request(app)
        .post('/api/v2/auth/2fa/setup/verify')
        .set('Cookie', [`access_token=${token}`, `sid=${mockSession.sid}`])
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.msg).toContain('Missing data');
    });
  });

  // ─── POST /api/v2/auth/2fa/login/verify ─────────────────────
  describe('POST /api/v2/auth/2fa/login/verify', () => {
    it('should return 400 when token is missing', async () => {
      const res = await request(app)
        .post('/api/v2/auth/2fa/login/verify')
        .send({ type: 'totp' });

      expect(res.status).toBe(400);
      expect(res.body.msg).toBe('Invalid data');
    });

    it('should return 400 when type is missing', async () => {
      const res = await request(app)
        .post('/api/v2/auth/2fa/login/verify')
        .send({ token: '123456' });

      expect(res.status).toBe(400);
      expect(res.body.msg).toBe('Invalid data');
    });

    it('should return 500 (thrown error) when session has no pending user', async () => {
      const res = await request(app)
        .post('/api/v2/auth/2fa/login/verify')
        .send({ token: '123456', type: 'totp' });

      // The controller throws Error("Session expired") which Express catches as 500
      expect(res.status).toBe(500);
    });
  });

  // ─── POST /api/v2/auth/2fa/disable ──────────────────────────
  describe('POST /api/v2/auth/2fa/disable', () => {
    it('should return 401 when not authenticated', async () => {
      const res = await request(app)
        .post('/api/v2/auth/2fa/disable')
        .send({ verifyType: 'password', token: 'pw' });

      expect(res.status).toBe(401);
    });

    it('should return 400 when verifyType is missing', async () => {
      const token = jwt.sign(
        { id: 'user-1', email: 'test@example.com' },
        process.env.JWT_ACCESS_SECRET!,
        { expiresIn: '1h' },
      );

      mockDbResults = { sessions: [mockSession] };

      const res = await request(app)
        .post('/api/v2/auth/2fa/disable')
        .set('Cookie', [`access_token=${token}`, `sid=${mockSession.sid}`])
        .send({ token: 'some-token' });

      expect(res.status).toBe(400);
      expect(res.body.msg).toBe('Invalid details');
    });

    it('should return 400 when token is missing', async () => {
      const accessToken = jwt.sign(
        { id: 'user-1', email: 'test@example.com' },
        process.env.JWT_ACCESS_SECRET!,
        { expiresIn: '1h' },
      );

      mockDbResults = { sessions: [mockSession] };

      const res = await request(app)
        .post('/api/v2/auth/2fa/disable')
        .set('Cookie', [`access_token=${accessToken}`, `sid=${mockSession.sid}`])
        .send({ verifyType: 'password' });

      expect(res.status).toBe(400);
      expect(res.body.msg).toBe('Invalid details');
    });
  });

  // ─── POST /api/v2/auth/2fa/disable/request-otp ──────────────
  describe('POST /api/v2/auth/2fa/disable/request-otp', () => {
    it('should return 401 when not authenticated', async () => {
      const res = await request(app)
        .post('/api/v2/auth/2fa/disable/request-otp');

      expect(res.status).toBe(401);
    });

    it('should return 401 when user is not found in DB', async () => {
      const token = jwt.sign(
        { id: 'user-1', email: 'test@example.com' },
        process.env.JWT_ACCESS_SECRET!,
        { expiresIn: '1h' },
      );

      mockDbResults = { sessions: [mockSession], users: [] };

      const res = await request(app)
        .post('/api/v2/auth/2fa/disable/request-otp')
        .set('Cookie', [`access_token=${token}`, `sid=${mockSession.sid}`]);

      expect(res.status).toBe(401);
      expect(res.body.msg).toBe('Unauthorized');
    });

    it('should return 200 and send OTP when user exists', async () => {
      const token = jwt.sign(
        { id: 'user-1', email: 'test@example.com' },
        process.env.JWT_ACCESS_SECRET!,
        { expiresIn: '1h' },
      );

      mockDbResults = { sessions: [mockSession], users: [mockUser] };

      const res = await request(app)
        .post('/api/v2/auth/2fa/disable/request-otp')
        .set('Cookie', [`access_token=${token}`, `sid=${mockSession.sid}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});

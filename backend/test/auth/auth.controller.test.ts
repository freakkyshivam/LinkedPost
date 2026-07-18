import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

// ── Shared mock state ───────────────────────────────────────────
const mockDbUser = {
  id: 'user-1',
  name: 'Test User',
  email: 'test@example.com',
  avatar: null,
  created_at: new Date(),
  updated_at: new Date(),
};

const mockPassword = {
  user_id: 'user-1',
  hashPassword: '$argon2-hashed-password',
};

const mockSession = {
  sid: 'existing-session-id',
  user_id: 'user-1',
  refresh_token: 'some-refresh-token',
  expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  user_agent: 'test-agent',
  ip: '127.0.0.1',
  created_at: new Date(),
};

// Mock modules 

// Database mock — returns empty by default; tests override via mockDbResults
let mockDbResults: Record<string, any[]> = {};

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
    transaction: vi.fn(async (fn: any) => fn({
      insert: () => ({ values: () => ({ onConflictDoUpdate: async () => {} }) }),
      update: () => ({ set: () => ({ where: async () => {} }) }),
      delete: () => ({ where: async () => {} }),
    })),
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

// Mock argon2
vi.mock('argon2', () => ({
  default: {
    verify: vi.fn(async (hash: string, password: string) => password === 'correct-password'),
    hash: vi.fn(async (password: string) => `$argon2id$hashed:${password}`),
  },
}));

// Mock Redis
vi.mock('../../src/config/redis.js', () => ({
  default: {
    get: vi.fn(async () => null),
    set: vi.fn(async () => 'OK'),
    del: vi.fn(async () => 1),
  },
}));

// Mock email queues
vi.mock('../../src/modules/notifications/queue/v1/queue.js', () => ({
  emailQueue: { add: vi.fn(async () => {}) },
}));
vi.mock('../../src/modules/notifications/queue/v2/queue.js', () => ({
  emailQueueV2: { add: vi.fn(async () => {}) },
}));
vi.mock('../../src/modules/notifications/queue/v2/worker.js', () => ({
  type: {} as any,
}));

// Mock rate limiters (pass-through)
vi.mock('../../src/shared/rateLimit/auth-rate-limit.js', () => ({
  authRateLimit: (_req: any, _res: any, next: any) => next(),
  loginRateLimit: (_req: any, _res: any, next: any) => next(),
  otpRateLimit: (_req: any, _res: any, next: any) => next(),
  generalAuthRateLimit: (_req: any, _res: any, next: any) => next(),
}));

// Mock cron / schedulers
vi.mock('../../src/modules/automation/schedular/v2/draft_generation_cron.js', () => ({ startDraftGenerationCron: vi.fn() }));
vi.mock('../../src/modules/automation/schedular/v2/auto_publish_cron.js', () => ({ startAutoPublishCron: vi.fn() }));
vi.mock('../../src/modules/automation/schedular/v2/scheduled_publish_cron.js', () => ({ startScheduledPublishCron: vi.fn() }));
vi.mock('../../src/modules/automation/schedular/v1/schedular.service.js', () => ({ startSchedular: vi.fn() }));

// Mock workers that start on import
vi.mock('../../src/modules/automation/queue/v1/worker.js', () => ({}));
vi.mock('../../src/modules/notifications/queue/v1/worker.js', () => ({}));
vi.mock('../../src/modules/automation/queue/v2/draft/draft.worker.js', () => ({}));
vi.mock('../../src/modules/automation/queue/v2/auto-publish/auto.publish.worker.js', () => ({}));

// Mock Google strategy
vi.mock('../../src/modules/auth/strategies/google.strategy.js', () => ({
  oauthClient: {
    generateAuthUrl: vi.fn(() => 'https://accounts.google.com/o/oauth2/auth?fake=1'),
    getToken: vi.fn(async () => ({ tokens: { access_token: 'goog-token' } })),
    setCredentials: vi.fn(),
  },
  scopes: ['openid', 'profile', 'email'],
  getGoogleUser: vi.fn(async () => ({
    id: 'google-id-123',
    email: 'test@example.com',
    name: 'Google User',
    picture: 'https://example.com/avatar.jpg',
  })),
}));

// Mock encrypt
vi.mock('../../src/shared/utils/encrypt-decrypt-key.js', () => ({
  encrypt: vi.fn((val: string) => `encrypted:${val}`),
  decrypt: vi.fn((val: string) => val.replace('encrypted:', '')),
}));

import app from '../../src/app.js';

// Tests 

describe('V2 Auth Controller – loginWithPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDbResults = {};
  });

  it('should return 400 when email is missing', async () => {
    const res = await request(app)
      .post('/api/v2/auth/login')
      .send({ password: 'test' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.msg).toBe('Invalid details');
  });

  it('should return 400 when password is missing', async () => {
    const res = await request(app)
      .post('/api/v2/auth/login')
      .send({ email: 'test@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.msg).toBe('Invalid details');
  });

  it('should return 400 when password is empty string', async () => {
    const res = await request(app)
      .post('/api/v2/auth/login')
      .send({ email: 'test@example.com', password: '' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.msg).toBe('Invalid details');
  });

  it('should return 400 when user is not found', async () => {
    mockDbResults = { users: [] };

    const res = await request(app)
      .post('/api/v2/auth/login')
      .send({ email: 'noone@test.com', password: 'pw' });

    expect(res.status).toBe(400);
    expect(res.body.msg).toBe('Invalid email or password');
  });

  it('should return 400 when user has no password (Google-only account)', async () => {
    mockDbResults = {
      users: [mockDbUser],
      user_password: [{ user_id: 'user-1', hashPassword: null }],
    };

    const res = await request(app)
      .post('/api/v2/auth/login')
      .send({ email: 'test@example.com', password: 'pw' });

    expect(res.status).toBe(400);
    expect(res.body.msg).toContain('Password login not available');
  });

  it('should return 400 when password is incorrect', async () => {
    mockDbResults = {
      users: [mockDbUser],
      user_password: [mockPassword],
      two_fa_schema: [],
    };

    const res = await request(app)
      .post('/api/v2/auth/login')
      .send({ email: 'test@example.com', password: 'wrong-password' });

    expect(res.status).toBe(400);
    expect(res.body.msg).toBe('Invalid email or password');
  });

  it('should return 200 with 2FA redirect when 2FA is enabled', async () => {
    mockDbResults = {
      users: [mockDbUser],
      user_password: [mockPassword],
      two_fa_schema: [{ user_id: 'user-1', twoFactorEnabled: true, twoFactorSecret: 'SECRET' }],
    };

    const res = await request(app)
      .post('/api/v2/auth/login')
      .send({ email: 'test@example.com', password: 'correct-password' });

    expect(res.status).toBe(200);
    expect(res.body.is2Fa).toBe(true);
    expect(res.body.frontendRedirectUrl).toBe('/auth/2fa/verify');
  });

  it('should return 200 with success when login is valid and no 2FA', async () => {
    mockDbResults = {
      users: [mockDbUser],
      user_password: [mockPassword],
      two_fa_schema: [],
      sessions: [], // no existing session
    };

    const res = await request(app)
      .post('/api/v2/auth/login')
      .send({ email: 'test@example.com', password: 'correct-password' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.msg).toBe('Login successfully');
    expect(res.body.data).toHaveProperty('email', 'test@example.com');
  });
});

describe('V2 Auth Controller – forgotPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDbResults = {};
  });

  it('should return 400 when email is missing', async () => {
    const res = await request(app)
      .post('/api/v2/auth/forgot-password')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.msg).toBe('Invalid data');
  });

  it('should return 200 even when user does not exist (security)', async () => {
    mockDbResults = { users: [] };

    const res = await request(app)
      .post('/api/v2/auth/forgot-password')
      .send({ email: 'nobody@test.com' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should return 200 and send OTP when user exists', async () => {
    mockDbResults = { users: [mockDbUser] };

    const res = await request(app)
      .post('/api/v2/auth/forgot-password')
      .send({ email: 'test@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.msg).toContain('otp');
  });
});

describe('V2 Auth Controller – resetPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDbResults = {};
  });

  it('should return 400 when otp is missing', async () => {
    const res = await request(app)
      .post('/api/v2/auth/reset-password')
      .send({ password: 'new-pw' });

    expect(res.status).toBe(400);
    expect(res.body.msg).toBe('Invalid data');
  });

  it('should return 400 when password is missing', async () => {
    const res = await request(app)
      .post('/api/v2/auth/reset-password')
      .send({ otp: 'ABC123' });

    expect(res.status).toBe(400);
    expect(res.body.msg).toBe('Invalid data');
  });

  it('should return 403 when there is no pending session user', async () => {
    const res = await request(app)
      .post('/api/v2/auth/reset-password')
      .send({ otp: 'ABC123', password: 'new-pw' });

    expect(res.status).toBe(403);
    expect(res.body.msg).toContain('Session expired');
  });
});

describe('V1 Auth Routes – Google', () => {
  it('should redirect to Google OAuth on GET /api/v1/auth/google', async () => {
    const res = await request(app).get('/api/v1/auth/google');
    expect(res.status).toBe(302);
    expect(res.headers.location).toContain('accounts.google.com');
  });
});

describe('V2 Auth Routes – Google', () => {
  it('should redirect to Google OAuth on GET /api/v2/auth/google', async () => {
    const res = await request(app).get('/api/v2/auth/google');
    expect(res.status).toBe(302);
    expect(res.headers.location).toContain('accounts.google.com');
  });
});

describe('V1 Auth Routes – Logout', () => {
  it('should redirect after logout', async () => {
    const res = await request(app).get('/api/v1/auth/logout');
    expect(res.status).toBe(302);
  });
});

describe('V1 Auth Routes – Active Session', () => {
  it('should return 403 when no pending user in session', async () => {
    const res = await request(app).get('/api/v1/auth/active-session');
    expect(res.status).toBe(403);
    expect(res.body.msg).toBe('No pending login');
  });
});

describe('V1 Auth Routes – Refresh Token', () => {
  it('should return 401 when sid cookie is missing', async () => {
    const res = await request(app)
      .post('/api/v1/auth/refresh');

    expect(res.status).toBe(401);
    expect(res.body.msg).toBe('Session id is missing');
  });
});

describe('V1 Auth Routes – Terminate Other', () => {
  it('should return 403 when no pending user in session', async () => {
    const res = await request(app)
      .post('/api/v1/auth/terminate-other');

    expect(res.status).toBe(403);
    expect(res.body.msg).toBe('No pending login');
  });
});

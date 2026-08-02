import { useState } from 'react';
import {
  Database, Shield, User, Clock,
  FileText, Activity, Search, Filter, HelpCircle, Layers, CheckCircle2,
  ChevronDown, ChevronUp, AlertCircle
} from 'lucide-react';

interface ColumnInfo {
  name: string;
  type: string;
  constraints?: string;
  desc: string;
}

interface SchemaItem {
  tableName: string;
  version: 'V1' | 'V2';
  category: 'Auth' | 'Post' | 'User Profile' | 'Automation';
  purpose: string;
  whyUsed: string;
  whereUsed: string[];
  columns: ColumnInfo[];
}

const SCHEMAS: SchemaItem[] = [
  {
    tableName: 'users',
    version: 'V1',
    category: 'Auth',
    purpose: 'Core user identity profiles',
    whyUsed: 'Serves as the root database record for all registered users, keeping basic credentials and account info separated from auth credentials.',
    whereUsed: [
      'requireToken middleware to verify sessions',
      'Profile settings and API keys connections',
      'All V1 and V2 relational queries via user_id foreign keys'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Unique identifier for each user' },
      { name: 'name', type: 'varchar(255)', constraints: 'notNull', desc: 'Display name from OAuth or password register' },
      { name: 'email', type: 'varchar(75)', constraints: 'notNull, unique', desc: 'Primary user email' },
      { name: 'avatar', type: 'varchar', constraints: 'optional', desc: 'URL of the user\'s profile picture' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Account registration time' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Last time profile was updated' }
    ]
  },
  {
    tableName: 'sessions',
    version: 'V1',
    category: 'Auth',
    purpose: 'Active user login sessions tracker',
    whyUsed: 'Enforces session validation, implements security checks for simultaneous multi-device logins, and handles secure JWT refresh token rotations.',
    whereUsed: [
      'requireToken middleware validation checks',
      'Active session check endpoint GET /api/v1/auth/active-session',
      'Session termination endpoint POST /api/v1/auth/terminate-other',
      'Token rotation endpoint POST /api/v1/auth/refresh'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Unique session ID (stored in sid cookie)' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id', desc: 'The user this session belongs to' },
      { name: 'refresh_token', type: 'varchar', constraints: 'notNull', desc: 'Secure JWT refresh token stored in DB' },
      { name: 'device_agent', type: 'varchar', constraints: 'optional', desc: 'Browser User-Agent header (for active session screen)' },
      { name: 'ip_address', type: 'varchar', constraints: 'optional', desc: 'Client IP address at login' },
      { name: 'expires_at', type: 'timestamp', constraints: 'notNull', desc: 'Session expiration date (used to clean stale sessions)' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Timestamp when session was initiated' }
    ]
  },
  {
    tableName: 'google_oauth_token',
    version: 'V1',
    category: 'Auth',
    purpose: 'Google OAuth account mapper',
    whyUsed: 'Provides a normalized relationship mapping Google OAuth account IDs to internal application users.',
    whereUsed: [
      'Google Login callback GET /api/v1/auth/google/callback',
      'Google Login V2 callback GET /api/v2/auth/google/callback'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Relational mapping row identifier' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id, unique', desc: 'Internal user ID reference' },
      { name: 'google_id', type: 'varchar(255)', constraints: 'notNull, unique', desc: 'Google profile primary identifier key' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Date connected' }
    ]
  },
  {
    tableName: 'linkedin_oauth_token',
    version: 'V1',
    category: 'Auth',
    purpose: 'LinkedIn OAuth account mapper',
    whyUsed: 'Stores the normalized relation mapping the user\'s LinkedIn social ID to the internal user profile.',
    whereUsed: [
      'LinkedIn Login callback GET /api/v1/auth/linkedin/callback',
      'LinkedIn Account connection callback GET /api/v1/auth/linkedin/connect/callback'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Relational mapping row identifier' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id, unique', desc: 'Internal user ID reference' },
      { name: 'google_id', type: 'varchar(255)', constraints: 'notNull, unique', desc: 'LinkedIn profile unique ID string' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Date connected' }
    ]
  },
  {
    tableName: 'linkedin_tokens',
    version: 'V1',
    category: 'Auth',
    purpose: 'LinkedIn access token credentials storage',
    whyUsed: 'Stores the encrypted OAuth access token and expiry details needed to publish content to the user\'s LinkedIn feed on their behalf.',
    whereUsed: [
      'LinkedIn publishing service publishToLinkedIn()',
      'LinkedIn Token validity checks in user profile endpoints',
      'Worker queue auto-publish jobs'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Credential record ID' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id, unique', desc: 'User owner reference' },
      { name: 'access_token', type: 'varchar', constraints: 'notNull', desc: 'AES-256 encrypted LinkedIn API token' },
      { name: 'expires_at', type: 'timestamp', constraints: 'notNull', desc: 'LinkedIn API access token expiry time' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Linked time' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Refresh update time' }
    ]
  },
  {
    tableName: 'user_password',
    version: 'V2',
    category: 'Auth',
    purpose: 'Local password credentials storage',
    whyUsed: 'Implements local email-password credentials login. Normalizes user records by moving secure hashes out of the core users table.',
    whereUsed: [
      'V2 Password login POST /api/v2/auth/login',
      'V2 Password setup POST /api/v2/user/set-password',
      'V2 Password update PATCH /api/v2/user/update-password',
      'V2 Password reset POST /api/v2/auth/reset-password'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Credential record ID' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id, unique', desc: 'User owner reference' },
      { name: 'password', type: 'varchar', constraints: 'notNull', desc: 'Argon2 secure password hash' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Password set time' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Last password change time' }
    ]
  },
  {
    tableName: 'two_fa_schema',
    version: 'V2',
    category: 'Auth',
    purpose: 'Two-Factor Authentication (2FA) settings',
    whyUsed: 'Holds the secure secrets and flags required to enforce 2FA verification steps during user login.',
    whereUsed: [
      '2FA setup generation POST /api/v2/auth/2fa/setup',
      '2FA activation verification POST /api/v2/auth/2fa/setup/verify',
      '2FA login checks POST /api/v2/auth/2fa/login/verify',
      '2FA disabling service POST /api/v2/auth/2fa/disable'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: '2FA settings ID' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id, unique', desc: 'User reference' },
      { name: 'two_factor_enabled', type: 'boolean', constraints: 'default(false)', desc: 'Is 2FA active on user account' },
      { name: 'two_factor_secret', type: 'varchar', constraints: 'optional', desc: 'Encrypted TOTP authentication secret' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Setup date' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Last modification date' }
    ]
  },
  {
    tableName: 'backup_codes',
    version: 'V2',
    category: 'Auth',
    purpose: 'One-time recovery backup codes',
    whyUsed: 'Provides recovery codes for users locked out of their authenticator app. Stored using SHA-256 hashing to ensure security.',
    whereUsed: [
      '2FA recovery setup (created during 2FA activation)',
      '2FA recovery verification login POST /api/v2/auth/2fa/login/verify'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Code record ID' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id', desc: 'User reference' },
      { name: 'code', type: 'varchar', constraints: 'notNull', desc: 'SHA-256 hashed 8-character recovery code' },
      { name: 'used', type: 'boolean', constraints: 'default(false)', desc: 'Flag indicating code usage' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Timestamp generated' }
    ]
  },
  {
    tableName: 'keys',
    version: 'V2',
    category: 'Auth',
    purpose: 'User\'s AI API keys dashboard configuration',
    whyUsed: 'Allows users to supply their own API keys (Gemini, Claude, OpenAI, Groq) to power personalized draft generation. Keeps API keys AES encrypted using key derived from user ID.',
    whereUsed: [
      'Keys storage endpoints POST & GET /api/v1/user/keys',
      'AI prompt content engine generators (V1 & V2)'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Key record ID' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id, unique', desc: 'User owner reference' },
      { name: 'ai_api_key', type: 'varchar', constraints: 'notNull', desc: 'AES encrypted API key' },
      { name: 'display_key', type: 'varchar', constraints: 'notNull', desc: 'Masked version of key (e.g. AIza****...****abc) for UI display' },
      { name: 'ai_provider', type: 'varchar(50)', constraints: 'notNull', desc: 'Name of provider: "gemini" | "openai" | "claude" | "groq"' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Created date' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Last modified date' }
    ]
  },
  {
    tableName: 'topics',
    version: 'V1',
    category: 'Post',
    purpose: 'User\'s automated writing topics (V1)',
    whyUsed: 'Used by the V1 content generator to focus on specific topics and count post generations.',
    whereUsed: [
      'V1 Topics CRUD APIs /api/v1/user/topics',
      'V1 Post generation trigger',
      'V1 Scheduler integrations'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Topic identifier' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id', desc: 'Topic owner user ID' },
      { name: 'topic_name', type: 'varchar(255)', constraints: 'notNull', desc: 'Label of topic (e.g. AI Technology)' },
      { name: 'post_count', type: 'integer', constraints: 'default(0)', desc: 'Number of posts published under this topic' },
      { name: 'expiry_till', type: 'timestamp', constraints: 'notNull', desc: 'Date when automated topic generation expires' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Created date' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Last modified date' }
    ]
  },
  {
    tableName: 'posts',
    version: 'V1',
    category: 'Post',
    purpose: 'LinkedIn posts queue table (V1)',
    whyUsed: 'Holds V1 AI generated content and posting status mappings.',
    whereUsed: [
      'V1 Posts fetch endpoint GET /api/v1/user/posts',
      'V1 Manual publish trigger POST /api/v1/user/posts/:id/publish',
      'V1 soft delete DELETE /api/v1/user/posts/:id'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Post identifier' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id', desc: 'Post author user ID' },
      { name: 'topic_id', type: 'uuid', constraints: 'references topics.id', desc: 'Associated topic' },
      { name: 'content', type: 'varchar', constraints: 'notNull', desc: 'LinkedIn post content text body' },
      { name: 'status', type: 'varchar(50)', constraints: 'default("pending")', desc: 'Status: "pending" | "posted" | "failed"' },
      { name: 'posted_at', type: 'timestamp', constraints: 'optional', desc: 'Exact date/time published to LinkedIn' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Generation time' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Last edit timestamp' }
    ]
  },
  {
    tableName: 'posts_v2',
    version: 'V2',
    category: 'Post',
    purpose: 'Personalized LinkedIn drafts queue (V2)',
    whyUsed: 'Core content engine storage for V2. Manages raw generated posts, user edits, published versions, image attachments, and LinkedIn URN references.',
    whereUsed: [
      'V2 Posts CRUD endpoints /api/v2/posts',
      'V2 Manual publish endpoint POST /api/v2/posts/:postId/publish',
      'V2 Token review endpoints /api/v2/posts/review/:token',
      'Scheduler auto-publish cron workers'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Post identifier' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id', desc: 'Post author user ID' },
      { name: 'generated_content', type: 'varchar', constraints: 'notNull', desc: 'Raw AI generated text content' },
      { name: 'edited_content', type: 'varchar', constraints: 'optional', desc: 'Content revised by user during review' },
      { name: 'published_content', type: 'varchar', constraints: 'optional', desc: 'Final content text pushed to LinkedIn' },
      { name: 'images', type: 'text[]', constraints: 'optional', desc: 'Array of image media attachment URLs' },
      { name: 'linkedin_post_urn', type: 'varchar(255)', constraints: 'optional', desc: 'URN ID returned by LinkedIn API' },
      { name: 'status', type: 'varchar(50)', constraints: 'default("draft")', desc: 'Status: "draft" | "published" | "failed" | "archived"' },
      { name: 'published_at', type: 'timestamp', constraints: 'optional', desc: 'Date published' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Generated time' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Modified time' },
      { name: 'deleted_at', type: 'timestamp', constraints: 'optional', desc: 'Soft delete timestamp' }
    ]
  },
  {
    tableName: 'draft_tokens',
    version: 'V2',
    category: 'Post',
    purpose: 'Secure email review magic link tokens',
    whyUsed: 'Facilitates the magic link flow. Generates secure, expiring tokens sent to user email so they can review, edit, and publish drafts without logging in.',
    whereUsed: [
      'V2 Scheduler generation worker (generates and emails token)',
      'V2 Public token endpoints /api/v2/posts/review/:token'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Token record ID' },
      { name: 'post_id', type: 'uuid', constraints: 'references posts_v2.id', desc: 'Associated draft post' },
      { name: 'token', type: 'varchar(255)', constraints: 'notNull, unique', desc: 'Hashed token string (SHA-256)' },
      { name: 'expires_at', type: 'timestamp', constraints: 'notNull', desc: 'Token expiration timestamp (usually 24h)' },
      { name: 'used', type: 'boolean', constraints: 'default(false)', desc: 'Flag preventing multi-use replay attacks' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Generation time' }
    ]
  },
  {
    tableName: 'scheduler',
    version: 'V1',
    category: 'Automation',
    purpose: 'Topic-based automation schedule registry (V1)',
    whyUsed: 'Stores V1 posting frequencies (daily, weekdays, weekly) converted to cron expressions for automation.',
    whereUsed: [
      'V1 Schedule setter POST /api/v1/automation/topics/:id/schedule',
      'V1 cron job runner checks'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Schedule record ID' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id', desc: 'User ID' },
      { name: 'topic_id', type: 'uuid', constraints: 'references topics.id, unique', desc: 'Scheduled topic' },
      { name: 'schedule_option', type: 'varchar(50)', constraints: 'notNull', desc: 'cadence: daily | weekly | weekdays' },
      { name: 'cron_expression', type: 'varchar(100)', constraints: 'notNull', desc: 'Calculated cron string (e.g. "0 9 * * *")' },
      { name: 'time', type: 'timestamp', constraints: 'optional', desc: 'Hour/minute context reference' },
      { name: 'hour', type: 'integer', constraints: 'notNull', desc: 'Scheduled hour' },
      { name: 'minute', type: 'integer', constraints: 'notNull', desc: 'Scheduled minute' },
      { name: 'next_run_time', type: 'timestamp', constraints: 'optional', desc: 'Calculated next generation time' },
      { name: 'is_active', type: 'boolean', constraints: 'default(true)', desc: 'Active scheduler flag' }
    ]
  },
  {
    tableName: 'user_persona',
    version: 'V2',
    category: 'User Profile',
    purpose: 'Onboarding professional persona context',
    whyUsed: 'Stores the professional details required by the AI engine to generate highly contextualized, persona-specific posts (e.g. tech stacks, goals).',
    whereUsed: [
      'V2 User Onboarding POST /api/v2/user/onboarding',
      'V2 User Profile fetch endpoints',
      'AI prompt content generators'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Persona record ID' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id, unique', desc: 'User reference' },
      { name: 'role', type: 'varchar(50)', constraints: 'notNull', desc: 'Career role: "Developer" | "HR" | "Founder" | etc.' },
      { name: 'focus', type: 'varchar', constraints: 'notNull', desc: 'Persona focus area (e.g. Backend, Devops)' },
      { name: 'goal', type: 'varchar', constraints: 'notNull', desc: 'Target objective (e.g. land a remote role)' },
      { name: 'onboarding_complete', type: 'boolean', constraints: 'default(true)', desc: 'Onboarding completed flag' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Onboarded date' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Last change date' }
    ]
  },
  {
    tableName: 'writing_style',
    version: 'V2',
    category: 'User Profile',
    purpose: 'AI content formatting preferences',
    whyUsed: 'Houses formatting parameters such as post length (short, medium, long), Hinglish/English language choice, emoji inclusion, and hashtag toggles.',
    whereUsed: [
      'V2 Writing style settings GET & PATCH /api/v2/user/writing-style',
      'AI post generation service prompt injector'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Writing style settings ID' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id, unique', desc: 'User reference' },
      { name: 'tone', type: 'varchar(50)', constraints: 'default("Professional")', desc: 'Tone: "Professional" | "Casual" | "Storytelling" | etc.' },
      { name: 'post_length', type: 'varchar(50)', constraints: 'default("medium")', desc: 'Length tier: short | medium | long' },
      { name: 'post_language', type: 'varchar(50)', constraints: 'default("English")', desc: 'Language: English | Hinglish' },
      { name: 'emoji_enabled', type: 'boolean', constraints: 'default(false)', desc: 'Include emojis in post' },
      { name: 'hashtag_enabled', type: 'boolean', constraints: 'default(true)', desc: 'Append hashtags at end of post' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Created timestamp' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Last update timestamp' }
    ]
  },
  {
    tableName: 'user_preferences',
    version: 'V2',
    category: 'User Profile',
    purpose: 'Automation workflow preferences',
    whyUsed: 'Enforces automation preferences, including whether auto-publish is active and the review window duration before automatic posting.',
    whereUsed: [
      'V2 User preferences settings GET & PATCH /api/v2/user/preferences',
      'Auto-publish cron runner checks'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Preference ID' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id, unique', desc: 'User reference' },
      { name: 'auto_publish_enabled', type: 'boolean', constraints: 'default(false)', desc: 'If true, publishes automatically after review window expires' },
      { name: 'email_notification_enabled', type: 'boolean', constraints: 'default(true)', desc: 'Toggle review email reminders' },
      { name: 'review_windows_hours', type: 'integer', constraints: 'default(24)', desc: 'Pending draft review period duration (1-72 hours)' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Created date' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Last modified date' }
    ]
  },
  {
    tableName: 'user_schedule',
    version: 'V2',
    category: 'User Profile',
    purpose: 'Draft generation schedule registry (V2)',
    whyUsed: 'Tracks the generation times (frequency, timezone context) for the automated draft cron engine.',
    whereUsed: [
      'V2 Scheduler dashboard settings GET & PATCH /api/v2/user/schedule',
      'V2 Scheduler cron engine / check active schedules'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Schedule record ID' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id, unique', desc: 'User reference' },
      { name: 'frequency', type: 'varchar(50)', constraints: 'default("daily")', desc: 'Daily | Every 2 days | Weekly' },
      { name: 'hour', type: 'integer', constraints: 'default(18)', desc: 'Scheduler hour' },
      { name: 'minute', type: 'integer', constraints: 'default(0)', desc: 'Scheduler minute' },
      { name: 'timezone', type: 'varchar(100)', constraints: 'default("Asia/Kolkata")', desc: 'Timezone context' },
      { name: 'is_active', type: 'boolean', constraints: 'default(false)', desc: 'Active scheduler status' },
      { name: 'last_run_at', type: 'timestamp', constraints: 'optional', desc: 'Last time scheduler ran' },
      { name: 'next_run_at', type: 'timestamp', constraints: 'optional', desc: 'Calculated next scheduled draft generation time' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Created date' },
      { name: 'updated_at', type: 'timestamp', constraints: 'onUpdateNow', desc: 'Last update date' }
    ]
  },
  {
    tableName: 'user_insights',
    version: 'V2',
    category: 'User Profile',
    purpose: 'AI Brand insights tracking & analytics',
    whyUsed: 'Holds brand metrics and AI insights analysis computed from user posts.',
    whereUsed: [
      'Insights Queue background worker jobs',
      'Analytics dashboard panels'
    ],
    columns: [
      { name: 'id', type: 'uuid', constraints: 'primaryKey, defaultRandom', desc: 'Insights record ID' },
      { name: 'user_id', type: 'uuid', constraints: 'references users.id', desc: 'User reference' },
      { name: 'generated_content', type: 'varchar', constraints: 'notNull', desc: 'Raw generated post context' },
      { name: 'edited_content', type: 'varchar', constraints: 'optional', desc: 'User edited post context' },
      { name: 'published_content', type: 'varchar', constraints: 'notNull', desc: 'Final published post content body' },
      { name: 'insights', type: 'jsonb', constraints: 'optional', desc: 'Brand analysis parameters generated by AI' },
      { name: 'created_at', type: 'timestamp', constraints: 'defaultNow', desc: 'Analysis completion date' }
    ]
  }
];

export function SchemasPage() {
  const [search, setSearch] = useState('');
  const [verFilter, setVerFilter] = useState<'All' | 'V1' | 'V2'>('All');
  const [catFilter, setCatFilter] = useState<'All' | 'Auth' | 'Post' | 'User Profile' | 'Automation'>('All');
  const [expandedTable, setExpandedTable] = useState<string | null>(SCHEMAS[0].tableName);

  const filteredSchemas = SCHEMAS.filter(item => {
    const matchesSearch = item.tableName.toLowerCase().includes(search.toLowerCase()) ||
      item.purpose.toLowerCase().includes(search.toLowerCase()) ||
      item.columns.some(col => col.name.toLowerCase().includes(search.toLowerCase()));
    const matchesVersion = verFilter === 'All' || item.version === verFilter;
    const matchesCategory = catFilter === 'All' || item.category === catFilter;
    return matchesSearch && matchesVersion && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Auth': return <Shield className="w-4 h-4 text-accent-emerald" />;
      case 'Post': return <FileText className="w-4 h-4 text-accent-blue-bright" />;
      case 'User Profile': return <User className="w-4 h-4 text-accent-cyan" />;
      case 'Automation': return <Clock className="w-4 h-4 text-accent-amber" />;
      default: return <Database className="w-4 h-4 text-text-muted" />;
    }
  };

  return (
    <main className="min-h-screen bg-bg-base pt-20 pb-16 px-4 sm:px-6 md:px-8">
      <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle/50 pb-6">
          <div className="space-y-1">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-text-primary tracking-tight flex items-center gap-2">
              <Database className="w-7 h-7 text-accent-blue-bright" />
              Database Schemas
            </h1>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              Explore the database entity architecture, version groupings, relational details, and target operations.
            </p>
          </div>
          <span className="self-start sm:self-center text-[10px] font-bold border border-border-subtle bg-bg-surface text-text-muted px-2.5 py-1 rounded-md uppercase tracking-wider">
            {SCHEMAS.length} Tables Registered
          </span>
        </div>

        {/* Filters Panel */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-bg-surface border border-border-subtle rounded-2xl">
          {/* Search */}
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-text-dim" />
            <input
              type="text"
              placeholder="Search schemas by name, purpose, columns..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 bg-bg-base border border-border-subtle rounded-xl text-text-primary focus:outline-none focus:border-accent-blue transition-colors"
            />
          </div>

          {/* Version Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-2.5 w-4 h-4 text-text-dim" />
            <select
              value={verFilter}
              onChange={e => setVerFilter(e.target.value as any)}
              className="w-full text-xs pl-9 pr-3 py-2 bg-bg-base border border-border-subtle rounded-xl text-text-primary appearance-none focus:outline-none focus:border-accent-blue transition-colors"
            >
              <option value="All">All Versions</option>
              <option value="V1">Version 1 (V1)</option>
              <option value="V2">Version 2 (V2)</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Layers className="absolute left-3 top-2.5 w-4 h-4 text-text-dim" />
            <select
              value={catFilter}
              onChange={e => setCatFilter(e.target.value as any)}
              className="w-full text-xs pl-9 pr-3 py-2 bg-bg-base border border-border-subtle rounded-xl text-text-primary appearance-none focus:outline-none focus:border-accent-blue transition-colors"
            >
              <option value="All">All Modules</option>
              <option value="Auth">Auth &amp; Keys</option>
              <option value="Post">Posts &amp; Tokens</option>
              <option value="User Profile">User &amp; Writing Style</option>
              <option value="Automation">Automation &amp; Scheduler</option>
            </select>
          </div>
        </div>

        {/* Schemas List */}
        <div className="space-y-4">
          {filteredSchemas.length > 0 ? (
            filteredSchemas.map(item => {
              const isOpen = expandedTable === item.tableName;
              const versionCls =
                item.version === 'V2'
                  ? 'bg-accent-blue/10 border-accent-blue/30 text-accent-blue-bright'
                  : 'bg-bg-elevated border-border-default text-text-secondary';

              return (
                <div
                  key={item.tableName}
                  className="bg-bg-surface border border-border-subtle rounded-2xl overflow-hidden hover:border-border-default transition-all duration-200"
                >
                  {/* Table Header */}
                  <button
                    onClick={() => setExpandedTable(isOpen ? null : item.tableName)}
                    className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-1.5 rounded-lg bg-bg-base border border-border-subtle shrink-0">
                        {getCategoryIcon(item.category)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <code className="text-sm sm:text-base font-bold text-text-primary font-mono truncate">
                            {item.tableName}
                          </code>
                          <span className={`text-[9px] font-bold border px-1.5 py-0.5 rounded uppercase tracking-wider ${versionCls}`}>
                            {item.version}
                          </span>
                        </div>
                        <p className="text-xs text-text-muted mt-0.5 truncate">{item.purpose}</p>
                      </div>
                    </div>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
                  </button>

                  {/* Table Details */}
                  {isOpen && (
                    <div className="border-t border-border-subtle/50 px-5 pb-6 pt-5 space-y-5">
                      
                      {/* Why Used description */}
                      <div className="space-y-1.5">
                        <h4 className="text-[10px] uppercase font-extrabold text-text-muted tracking-wider flex items-center gap-1">
                          <HelpCircle className="w-3.5 h-3.5" /> Technical Purpose &amp; Rationale
                        </h4>
                        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed pl-4 border-l border-border-default">
                          {item.whyUsed}
                        </p>
                      </div>

                      {/* Where Used files references */}
                      <div className="space-y-2">
                        <h4 className="text-[10px] uppercase font-extrabold text-text-muted tracking-wider flex items-center gap-1">
                          <Activity className="w-3.5 h-3.5" /> Code Integration References
                        </h4>
                        <div className="flex flex-wrap gap-2 pl-4">
                          {item.whereUsed.map((ref, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1.5 text-[10px] font-semibold bg-bg-base border border-border-subtle/60 text-text-secondary px-2.5 py-1 rounded-lg"
                            >
                              <CheckCircle2 className="w-2.5 h-2.5 text-accent-emerald shrink-0" />
                              {ref}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Columns Table */}
                      <div className="space-y-2.5">
                        <h4 className="text-[10px] uppercase font-extrabold text-text-muted tracking-wider flex items-center gap-1">
                          <Database className="w-3.5 h-3.5" /> Schema Columns
                        </h4>
                        <div className="border border-border-subtle rounded-xl overflow-hidden">
                          <table className="w-full text-xs">
                            <thead className="bg-bg-elevated">
                              <tr className="border-b border-border-subtle/50 text-text-muted font-semibold">
                                <th className="text-left px-3 py-2">Column Name</th>
                                <th className="text-left px-3 py-2">Type</th>
                                <th className="text-left px-3 py-2">Constraints</th>
                                <th className="text-left px-3 py-2">Description</th>
                              </tr>
                            </thead>
                            <tbody>
                              {item.columns.map((col, idx) => (
                                <tr key={idx} className="border-b border-border-subtle/30 last:border-0 hover:bg-bg-base/30">
                                  <td className="px-3 py-2 font-mono text-accent-blue-bright font-semibold">{col.name}</td>
                                  <td className="px-3 py-2 text-text-primary font-mono text-[11px]">{col.type}</td>
                                  <td className="px-3 py-2">
                                    {col.constraints ? (
                                      <span className="inline-block text-[9px] font-mono font-semibold bg-accent-amber/15 text-accent-amber border border-accent-amber/20 px-1 py-0.5 rounded">
                                        {col.constraints}
                                      </span>
                                    ) : (
                                      <span className="text-[9px] text-text-muted italic">none</span>
                                    )}
                                  </td>
                                  <td className="px-3 py-2 text-text-secondary">{col.desc}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 bg-bg-surface border border-border-subtle rounded-2xl space-y-3">
              <div className="w-12 h-12 rounded-xl bg-bg-overlay border border-border-subtle flex items-center justify-center mx-auto">
                <AlertCircle className="w-5 h-5 text-text-muted" />
              </div>
              <div>
                <p className="text-xs font-semibold text-text-secondary">No schema table found</p>
                <p className="text-[11px] text-text-muted mt-1">Try refining your search filter query.</p>
              </div>
            </div>
          )}
        </div>

      </div>
    </main>
  );
}

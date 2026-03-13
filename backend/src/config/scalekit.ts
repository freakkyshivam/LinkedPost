import { Scalekit } from '@scalekit-sdk/node';
import 'dotenv/config';

export const scalekit = new Scalekit(
  process.env.SCALEKIT_ENV_URL!,
  process.env.SCALEKIT_CLIENT_ID!,
  process.env.SCALEKIT_CLIENT_SECRET!
);

export const REDIRECT_URI = `${process.env.SERVER_URL}/auth/callback`;
import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
 import { env } from '../config/env.js';
export const db = drizzle({ 
  connection: { 
    connectionString: env.DATABASE_URL! + '?sslmode=no-verify',
    ssl: true
  }
});



export default db;
import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
 
export const db = drizzle({ 
  connection: { 
    connectionString: process.env.DATABASE_URL! + '?sslmode=no-verify',
    ssl: true
  }
});



export default db;
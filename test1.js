import 'dotenv/config';
import { neon } from '@neondatabase/serverless';

const client = neon(process.env.DATABASE_URL);

async function testDB() {
  try {
    const res = await client.query('SELECT NOW()');
    console.log('Full result:', res);
    console.log('Rows:', res.rows);
  } catch (err) {
    console.error('DB query failed:', err);
    if (err.cause) console.error('Cause:', err.cause);
  }
}

testDB();

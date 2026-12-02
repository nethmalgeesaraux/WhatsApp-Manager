import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { Client } from 'pg';

async function main() {
  const migrationPath = path.resolve('prisma/migrations/0001_init/migration.sql');
  const sql = fs.readFileSync(migrationPath, 'utf8');

  const client = new Client({
    connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  try {
    const existing = await client.query(
      `SELECT to_regclass('public."Student"') AS tbl`,
    );
    if (!existing.rows[0]?.tbl) {
      await client.query(sql);
      console.log('Applied 0001_init migration to Supabase PostgreSQL!');
    } else {
      console.log('Tables already exist in Supabase PostgreSQL.');
    }

    const tables = await client.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`,
    );
    console.log(
      'Public tables:',
      tables.rows.map((r) => r.tablename).join(', '),
    );
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

/* eslint-disable @typescript-eslint/no-require-imports */
require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');
const p = new Pool({ connectionString: process.env.DATABASE_URL });
(async () => {
  const out = [];
  try {
    await p.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email text`);
    await p.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS password_hash text`);
    await p.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email_verified_at timestamptz`);
    // unique constraint on email only when non-null users exist
    await p.query(`DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_email_key') THEN
        ALTER TABLE profiles ADD CONSTRAINT profiles_email_key UNIQUE (email);
      END IF;
    END $$;`);
    await p.query(`CREATE TABLE IF NOT EXISTS email_verification_tokens (
      token text PRIMARY KEY,
      profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      expires_at timestamptz NOT NULL,
      created_at timestamptz DEFAULT now()
    )`);
    const cols = await p.query(`select column_name from information_schema.columns where table_name='profiles' order by ordinal_position`);
    out.push('profiles columns: ' + cols.rows.map(r => r.column_name).join(', '));
    const t = await p.query(`select table_name from information_schema.tables where table_schema='public' and table_name='email_verification_tokens'`);
    out.push('tokens table: ' + (t.rows.length ? 'exists' : 'MISSING'));
    await require('fs').promises.writeFile('ddl-result.txt', out.join('\n'));
  } catch (e) {
    await require('fs').promises.writeFile('ddl-result.txt', 'ERROR: ' + e.message);
  }
  await p.end();
})();

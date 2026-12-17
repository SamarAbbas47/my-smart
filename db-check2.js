/* eslint-disable @typescript-eslint/no-require-imports */
require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');
const p = new Pool({ connectionString: process.env.DATABASE_URL });
(async () => {
  const out = [];
  const fks = await p.query(`
    select conname, conrelid::regclass as tbl, pg_get_constraintdef(oid) as def
    from pg_constraint where contype='f' order by 2,1`);
  out.push(...fks.rows.map(r => `${r.conname} on ${r.tbl}: ${r.def}`));
  const idx = await p.query(`select indexname, indexdef from pg_indexes where tablename='profiles'`);
  out.push(...idx.rows.map(r => `${r.indexname}: ${r.indexdef}`));
  const trig = await p.query(`select tgname, tgrelid::regclass from pg_trigger where not tgisinternal`);
  out.push('triggers: ' + trig.rows.map(r => `${r.tgname}(${r.tgrelid})`).join(', '));
  await require('fs').promises.writeFile('db-check2.txt', out.join('\n'));
  await p.end();
})();

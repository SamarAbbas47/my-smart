/* eslint-disable @typescript-eslint/no-require-imports */
require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');
const p = new Pool({ connectionString: process.env.DATABASE_URL });
const BASE = 'http://localhost:3000';
const OUT = [];
const log = (s) => OUT.push(s);

(async () => {
  try {
    const warm = await fetch(`${BASE}/api/health`);
    log(`warmup health: ${warm.status}`);

    const email = `test${Date.now()}@shahmeer.local`;

    const reg = await fetch(`${BASE}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'testpass123', full_name: 'Test Customer', phone: '03001234567' }),
    });
    const regBody = await reg.json();
    log(`register: ${reg.status} role=${regBody.profile?.role} emailSent=${regBody.emailSent} err=${regBody.error}`);

    const csrf1 = await (await fetch(`${BASE}/api/auth/csrf`)).json();
    const signin1 = await fetch(`${BASE}/api/auth/callback/credentials`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', cookie: `authjs.csrf-token=${csrf1.csrfToken}` },
      body: `csrfToken=${encodeURIComponent(csrf1.csrfToken)}&email=${email}&password=testpass123&json=true`,
    });
    log(`signin before verify: ${signin1.status} (expect 401)`);
    if (signin1.status >= 500) {
      const b = await signin1.text();
      log('  500 body: ' + b.slice(0, 300).replace(/\n/g, ' '));
    }

    const t = await p.query('select token from email_verification_tokens order by created_at desc limit 1');
    const token = t.rows[0]?.token;
    log(`token from DB: ${token ? 'found' : 'MISSING'}`);

    const ver = await fetch(`${BASE}/api/verify-email?token=${token}`, { redirect: 'manual' });
    log(`verify: ${ver.status} location=${ver.headers.get('location')}`);

    const csrf2 = await (await fetch(`${BASE}/api/auth/csrf`)).json();
    const signin2 = await fetch(`${BASE}/api/auth/callback/credentials`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', cookie: `authjs.csrf-token=${csrf2.csrfToken}` },
      body: `csrfToken=${encodeURIComponent(csrf2.csrfToken)}&email=${email}&password=testpass123&json=true`,
    });
    const setCookie = signin2.headers.getSetCookie?.() ?? [];
    const sessionCookie = setCookie.map((c) => c.split(';')[0]).find((c) => c.startsWith('authjs.session-token='));
    log(`signin after verify: ${signin2.status} sessionCookie=${sessionCookie ? 'SET' : 'MISSING'}`);

    if (sessionCookie) {
      const sess = await (await fetch(`${BASE}/api/auth/session`, { headers: { cookie: sessionCookie } })).json();
      log(`session: role=${sess?.user?.role} email=${sess?.user?.email}`);

      const inv = await fetch(`${BASE}/api/inventory`, { headers: { cookie: sessionCookie } });
      const invBody = await inv.json();
      log(`inventory as customer: ${inv.status} stock_levels=${invBody.stock_levels?.length ?? invBody.error}`);

      const prod = await fetch(`${BASE}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie: sessionCookie },
        body: JSON.stringify({ name: 'Lint Test Product' }),
      });
      log(`product POST as customer: ${prod.status} (expect 403)`);

      await p.query('update profiles set role=$1 where email=$2', ['owner', email]);
      const csrf3 = await (await fetch(`${BASE}/api/auth/csrf`)).json();
      const signin3 = await fetch(`${BASE}/api/auth/callback/credentials`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', cookie: `authjs.csrf-token=${csrf3.csrfToken}` },
        body: `csrfToken=${encodeURIComponent(csrf3.csrfToken)}&email=${email}&password=testpass123&json=true`,
      });
      const ownerCookie = (signin3.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).find((c) => c.startsWith('authjs.session-token='));
      const sess3 = await (await fetch(`${BASE}/api/auth/session`, { headers: { cookie: ownerCookie } })).json();
      log(`owner session: role=${sess3?.user?.role}`);

      const prod2 = await fetch(`${BASE}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie: ownerCookie },
        body: JSON.stringify({ name: 'Auth Test Product', variants: [{ sku: `AUTHTEST-${Date.now()}`, selling_price: 1000 }] }),
      });
      const prod2body = await prod2.json();
      log(`product POST as owner: ${prod2.status} id=${prod2body.product?.id?.slice(0, 8) ?? prod2body.error}`);

      const audit = await p.query("select action from audit_events where entity_type='profiles' order by created_at desc limit 6");
      log(`recent profile audit: ${audit.rows.map(r => r.action).join(', ')}`);

      if (prod2body.product?.id) {
        await p.query('delete from variants where product_id=$1', [prod2body.product.id]);
        await p.query('delete from products where id=$1', [prod2body.product.id]);
      }
      await p.query('delete from email_verification_tokens where profile_id=(select id from profiles where email=$1)', [email]);
      await p.query('delete from audit_events where actor_id=(select id from profiles where email=$1)', [email]);
      await p.query('delete from profiles where email=$1', [email]);
      log('cleanup done');
    }
  } catch (e) {
    log('ERROR: ' + e.message);
  }
  await require('fs').promises.writeFile('auth-test-result.txt', OUT.join('\n'));
  await p.end();
})();

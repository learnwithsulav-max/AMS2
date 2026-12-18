import { readFileSync, existsSync } from 'node:fs';

function loadLocalEnv(file) {
  if (!existsSync(file)) return;
  const text = readFileSync(file, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!match || process.env[match[1]]) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

loadLocalEnv('.env.local');

const required = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  'NEXT_PUBLIC_ROOT_DOMAIN',
];
const production = process.argv.includes('--production');
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;

const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Deployment preflight failed. Missing: ${missing.join(', ')}`);
  process.exit(1);
}

const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
if (!/^([a-z0-9-]+\.)*[a-z0-9-]+\.[a-z]{2,}$/i.test(root)) {
  console.error('Deployment preflight failed. NEXT_PUBLIC_ROOT_DOMAIN is not a valid domain.');
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!/^https:\/\//i.test(url)) {
  console.error('Deployment preflight failed. NEXT_PUBLIC_SUPABASE_URL must use HTTPS.');
  process.exit(1);
}

if (production && !serviceRole) {
  console.error('Production preflight failed. SUPABASE_SERVICE_ROLE_KEY is required for server-side Supabase operations.');
  process.exit(1);
}
if (!serviceRole) {
  console.warn('Warning: SUPABASE_SERVICE_ROLE_KEY is not set. Local/readiness checks can continue, but production cutover is blocked.');
}

console.log(`Deployment preflight passed for ${root}${serviceRole ? ' with server credentials.' : ' for non-production checks.'}`);

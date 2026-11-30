/**
 * Creates backend/.env (and frontend/.env) from the .env.example templates
 * if they don't exist yet. Generates a random JWT_SECRET. Never overwrites.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

function ensureEnv(dir, transform = s => s) {
  const target = resolve(root, dir, '.env');
  const example = resolve(root, dir, '.env.example');
  if (existsSync(target)) {
    console.log(`✔ ${dir}/.env already exists — left unchanged`);
    return;
  }
  writeFileSync(target, transform(readFileSync(example, 'utf8')));
  console.log(`✔ Created ${dir}/.env from .env.example`);
}

ensureEnv('backend', s =>
  s.replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${randomBytes(32).toString('hex')}`)
);
ensureEnv('frontend');

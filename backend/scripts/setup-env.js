/**
 * Creates the project-wide .env (repository root) from .env.example
 * if it doesn't exist yet, with a freshly generated JWT_SECRET. Never overwrites.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const target = resolve(root, '.env');
const example = resolve(root, '.env.example');

if (existsSync(target)) {
  console.log('✔ .env already exists — left unchanged');
} else {
  const content = readFileSync(example, 'utf8').replace(
    /^JWT_SECRET=.*$/m,
    `JWT_SECRET=${randomBytes(32).toString('hex')}`
  );
  writeFileSync(target, content);
  console.log('✔ Created .env from .env.example (random JWT_SECRET generated)');
}

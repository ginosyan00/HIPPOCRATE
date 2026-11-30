import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

/**
 * Loads the single project-wide .env from the repository root.
 * Import this module before anything that reads process.env.
 * Variables already set in the real environment take precedence.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const ROOT_ENV_PATH = path.resolve(__dirname, '../../../.env');

dotenv.config({ path: ROOT_ENV_PATH });

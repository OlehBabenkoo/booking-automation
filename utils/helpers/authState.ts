import path from 'node:path';
import type { Account } from './accounts';

export const AUTH_DIR = path.resolve(__dirname, '../../.auth');

export const sessionFile = (account: Account) => path.join(AUTH_DIR, `session-${account.id}.json`);

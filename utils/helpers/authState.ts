import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { BrowserContext } from '@playwright/test';
import { type Account, PASSKEY_PROJECT } from './accounts';

export const AUTH_DIR = path.resolve(__dirname, '../../.auth');

type Passkey = Awaited<ReturnType<BrowserContext['credentials']['get']>>[number];
type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>;

export const sessionFile = (account: Account) => path.join(AUTH_DIR, `session-${account.id}.json`);

export const passkeyFile = path.join(AUTH_DIR, `passkey-${PASSKEY_PROJECT}.json`);

export const deviceStateFile = path.join(AUTH_DIR, `device-${PASSKEY_PROJECT}.json`);

async function readPasskeyJson<T>(envName: string, file: string): Promise<T> {
  const json = process.env[envName] ?? (existsSync(file) ? await readFile(file, 'utf8') : undefined);
  if (!json) {
    throw new Error(`No passkey: run npm run auth:passkey (CI: set the ${envName} secret)`);
  }
  return JSON.parse(json) as T;
}

export async function savePasskey(passkey: Passkey): Promise<void> {
  await mkdir(AUTH_DIR, { recursive: true });
  await writeFile(passkeyFile, JSON.stringify(passkey, null, 2), { mode: 0o600 });
}

export async function loadPasskey(context: BrowserContext): Promise<void> {
  const { rpId, id, privateKey, publicKey, userHandle } = await readPasskeyJson<Passkey>(
    'PASSKEY_JSON',
    passkeyFile,
  );
  await context.credentials.create(rpId, { id, privateKey, publicKey, userHandle });
  await context.credentials.install();
}

export const loadDeviceState = () => readPasskeyJson<StorageState>('PASSKEY_DEVICE_JSON', deviceStateFile);

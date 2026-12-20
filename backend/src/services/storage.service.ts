import fs from 'fs';
import path from 'path';
import { env } from '../config/env';

export interface StoredFile {
  storedName: string;
  url: string;
  driver: 'local' | 's3';
}

export function getPublicFileUrl(filename: string): string {
  return `/uploads/${path.basename(filename)}`;
}

export async function removeStoredFile(filename: string): Promise<void> {
  if (env.storageDriver === 'local') {
    const safePath = path.join(env.uploadDir, path.basename(filename));
    if (fs.existsSync(safePath)) {
      await fs.promises.unlink(safePath).catch(() => undefined);
    }
  }
}

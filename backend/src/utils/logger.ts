const stamp = () => new Date().toISOString();

export const logger = {
  info: (msg: string, meta?: unknown) => {
    console.log(`[${stamp()}] [INFO] ${msg}`, meta !== undefined ? meta : '');
  },
  warn: (msg: string, meta?: unknown) => {
    console.warn(`[${stamp()}] [WARN] ${msg}`, meta !== undefined ? meta : '');
  },
  error: (msg: string, meta?: unknown) => {
    console.error(`[${stamp()}] [ERROR] ${msg}`, meta !== undefined ? meta : '');
  },
};

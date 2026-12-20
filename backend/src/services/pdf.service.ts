import fs from 'fs';
import puppeteer from 'puppeteer-core';
import { env } from '../config/env';
import { logger } from '../utils/logger';

function findBrowserExecutable(): string | null {
  if (env.puppeteerExecutablePath && fs.existsSync(env.puppeteerExecutablePath)) {
    return env.puppeteerExecutablePath;
  }
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

export interface PdfRenderOptions {
  html: string;
  css?: string;
  fontLinks?: string[];
  paperSize?: 'A4' | 'LETTER';
  orientation?: 'portrait' | 'landscape';
  title?: string;
  pageRanges?: string;
}

function buildPrintableDocument(opts: PdfRenderOptions): string {
  const fontTags = (opts.fontLinks || [])
    .filter((u) => /^https:\/\/fonts\.googleapis\.com\//.test(u))
    .map((u) => `<link rel="stylesheet" href="${u.replace(/"/g, '&quot;')}" />`)
    .join('\n');

  const safeTitle = (opts.title || 'CV').replace(/[<>&"]/g, '');
  const size = opts.paperSize === 'LETTER' ? 'Letter' : 'A4';
  const orient = opts.orientation === 'landscape' ? ' landscape' : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${safeTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  ${fontTags}
  <style>
    @page { size: ${size}${orient}; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body { margin: 0; padding: 0; background: #ffffff; }
    .cv-page-break { page-break-before: always; break-before: page; }
    .cv-avoid-break { page-break-inside: avoid; break-inside: avoid; }
    a { color: inherit; text-decoration: none; }
    ${opts.css || ''}
  </style>
</head>
<body>
  ${opts.html}
</body>
</html>`;
}

export async function renderHtmlToPdfBuffer(opts: PdfRenderOptions): Promise<Buffer> {
  const executablePath = findBrowserExecutable();
  if (!executablePath) {
    throw new Error(
      'No Chrome/Chromium executable found for PDF rendering. Set PUPPETEER_EXECUTABLE_PATH in backend/.env.'
    );
  }

  let browser: any = null;
  try {
    browser = await puppeteer.launch({
      executablePath,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--font-render-hinting=none',
      ],
    });

    const page = await browser.newPage();
    const isLandscape = opts.orientation === 'landscape';
    const w = opts.paperSize === 'LETTER' ? 816 : 794;
    const h = opts.paperSize === 'LETTER' ? 1056 : 1123;
    await page.setViewport({
      width: isLandscape ? h : w,
      height: isLandscape ? w : h,
      deviceScaleFactor: 2,
    });

    const fullHtml = buildPrintableDocument(opts);
    await page.setContent(fullHtml, { waitUntil: ['load', 'networkidle0'], timeout: 25000 }).catch(async () => {
      await page.setContent(fullHtml, { waitUntil: 'load', timeout: 15000 });
    });

    // Wait briefly for web fonts to settle
    await page.evaluate(async () => {
      if ((document as any).fonts?.ready) {
        await Promise.race([(document as any).fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
      }
    });

    const pdfBytes = await page.pdf({
      format: opts.paperSize === 'LETTER' ? 'Letter' : 'A4',
      landscape: isLandscape,
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
      pageRanges: opts.pageRanges || undefined,
    });

    return Buffer.from(pdfBytes);
  } catch (err: any) {
    logger.error(`Puppeteer PDF export failed: ${err?.message || err}`);
    throw err;
  } finally {
    if (browser) {
      await browser.close().catch(() => undefined);
    }
  }
}

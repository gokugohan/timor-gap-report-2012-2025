import { list, put } from '@vercel/blob';

// Persistent visitor log stored in Vercel Blob storage (survives redeploys
// and cold starts, unlike the function's own /tmp filesystem).
const LOG_PATH = 'visitors.log';

function getClientIp(req) {
  const forwardedFor = req.headers['x-forwarded-for'];
  if (typeof forwardedFor === 'string' && forwardedFor.length > 0) {
    return forwardedFor.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

async function readExistingLog() {
  // head() needs a full blob URL, which we don't have a fixed one for, so
  // look the current blob up by its (stable, non-random-suffixed) pathname.
  const { blobs } = await list({ prefix: LOG_PATH, limit: 1 });
  const existingBlob = blobs.find((b) => b.pathname === LOG_PATH);
  if (!existingBlob) return '';
  const response = await fetch(existingBlob.url);
  return response.ok ? await response.text() : '';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const path = typeof req.body?.path === 'string' ? req.body.path.slice(0, 200) : 'unknown';
  const referrer = (req.headers['referer'] || req.headers['referrer'] || '').slice(0, 200);
  const userAgent = (req.headers['user-agent'] || 'unknown').slice(0, 300);
  const ip = getClientIp(req);
  const line = `${new Date().toISOString()}\t${ip}\t${path}\t${JSON.stringify(userAgent)}\t${referrer}\n`;

  try {
    const existing = await readExistingLog();
    await put(LOG_PATH, existing + line, {
      access: 'public',
      contentType: 'text/plain',
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    res.status(204).end();
  } catch (err) {
    console.error('Failed to log visit:', err);
    // TODO: remove `details` once the 500 is diagnosed — temporary so the
    // real error is visible in the browser without digging through Vercel's
    // dashboard logs.
    res.status(500).json({ error: 'Failed to log visit', details: err instanceof Error ? err.message : String(err) });
  }
}

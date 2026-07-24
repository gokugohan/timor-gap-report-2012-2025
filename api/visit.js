import { head, put } from '@vercel/blob';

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
  try {
    const blob = await head(LOG_PATH);
    const response = await fetch(blob.url);
    return response.ok ? await response.text() : '';
  } catch (err) {
    // No log file yet on first-ever visit.
    return '';
  }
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
    res.status(500).json({ error: 'Failed to log visit' });
  }
}

import { list } from '@vercel/blob';

// Read-only access to the private visitors.log blob written by /api/visit.
// Gated by VISITOR_LOG_KEY since the store is private and this is the only
// way to fetch its contents outside the Vercel dashboard.
const LOG_PATH = 'visitors.log';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const key = process.env.VISITOR_LOG_KEY;
  if (!key || req.query.key !== key) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const { blobs } = await list({ prefix: LOG_PATH, limit: 1 });
    const blob = blobs.find((b) => b.pathname === LOG_PATH);
    if (!blob) {
      res.status(404).json({ error: 'No visitor log yet' });
      return;
    }

    const response = await fetch(blob.url, {
      headers: { Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}` },
    });
    const text = await response.text();
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.status(200).send(text);
  } catch (err) {
    console.error('Failed to read visitor log:', err);
    res.status(500).json({ error: 'Failed to read visitor log' });
  }
}

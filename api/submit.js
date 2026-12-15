const { put } = require('@vercel/blob');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }
  try {
    const body = req.body || {};
    const r = parseInt(body.r, 10);
    if (!(r >= 1 && r <= 5)) {
      res.status(400).json({ error: 'bad_rating' });
      return;
    }
    const c = typeof body.c === 'string' ? body.c.slice(0, 2000) : '';
    const t = Date.now();
    const entry = { r: r, c: c, t: t };
    const key = 'fb/' + t + '-' + Math.random().toString(36).slice(2, 8) + '.json';
    await put(key, JSON.stringify(entry), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false
    });
    res.setHeader('cache-control', 'no-store');
    res.status(200).json({ ok: true, t: t });
  } catch (e) {
    res.status(500).json({ error: 'store_failed' });
  }
};

const { list, get } = require('@vercel/blob');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }
  try {
    const blobs = [];
    let cursor;
    do {
      const page = await list({ prefix: 'fb/', limit: 1000, cursor: cursor });
      for (const b of page.blobs) blobs.push(b);
      cursor = page.cursor;
    } while (cursor && blobs.length < 2000);

    // pathnames start with the ms timestamp, so a reverse string sort is newest-first
    blobs.sort(function (a, b) { return a.pathname < b.pathname ? 1 : -1; });

    const take = blobs.slice(0, 300);
    const items = await Promise.all(take.map(async function (b) {
      try {
        const g = await get(b.pathname, { access: 'private', useCache: false });
        const text = await new Response(g.stream).text();
        const x = JSON.parse(text);
        if (!(x && x.r >= 1 && x.r <= 5)) return null;
        return { r: x.r, c: typeof x.c === 'string' ? x.c : '', t: x.t || 0 };
      } catch (e) {
        return null;
      }
    }));

    res.setHeader('cache-control', 'no-store');
    res.status(200).json(items.filter(Boolean));
  } catch (e) {
    res.status(500).json({ error: 'list_failed' });
  }
};

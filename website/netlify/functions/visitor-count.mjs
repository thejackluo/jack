import { getStore } from '@netlify/blobs';

// POST increments (once per browser session, deduped client-side); GET reads.
// CAS retries keep overlapping visits from losing increments, and a per-minute
// cap limits scripted inflation — the counter is a fun stat, not analytics.
const MAX_PER_MINUTE = 20;
const ATTEMPTS = 4;

// One small, atomic snapshot. No device ID, URL, or calendar details leave the browser.
function snapshot(entry) {
  return {
    count: parseInt(entry?.data || '0', 10),
    days: entry?.metadata?.days ?? [],
  };
}
const respond = (data) => Response.json(data, { headers: { 'Cache-Control': 'no-store' } });

export default async (req) => {
  try {
    const production = ['jack-luo.com', 'www.jack-luo.com'].includes(new URL(req.url).hostname);
    if (!production || (process.env.CONTEXT && process.env.CONTEXT !== 'production')) {
      return respond({ count: null });
    }
    const store = getStore('site-stats');

    if (req.method !== 'POST') {
      return respond(snapshot(await store.getWithMetadata('visitors')));
    }

    const minute = Math.floor(Date.now() / 60000);
    const [bucketMin, bucketN] = ((await store.get('visitors:minute')) || '0:0').split(':');
    if (bucketMin === String(minute) && parseInt(bucketN, 10) >= MAX_PER_MINUTE) {
      return respond({ ...snapshot(await store.getWithMetadata('visitors')), logged: false });
    }

    // The client reports its first session of the UTC day via a boolean.
    const firstToday = req.headers.get('X-First-Today') === '1';
    const day = new Date().toISOString().slice(0, 10);
    for (let i = 0; i < ATTEMPTS; i++) {
      const entry = await store.getWithMetadata('visitors');
      const previous = snapshot(entry);
      const count = previous.count + 1;
      const today = previous.days.find(row => row[0] === day) ?? [day, 0, 0];
      const days = [
        [day, today[1] + 1, today[2] + Number(firstToday)],
        ...previous.days.filter(row => row[0] !== day),
      ].slice(0, 14);
      const condition = entry?.etag ? { onlyIfMatch: entry.etag } : { onlyIfNew: true };
      const res = await store.set('visitors', String(count), {
        ...condition, metadata: { ...entry?.metadata, days },
      });
      if (res.modified) {
        const next = bucketMin === String(minute) ? parseInt(bucketN, 10) + 1 : 1;
        await store.set('visitors:minute', `${minute}:${next}`).catch(() => {});
        return respond({ count, days, logged: true });
      }
    }

    return respond({ ...snapshot(await store.getWithMetadata('visitors')), logged: false });
  } catch {
    return Response.json({ count: null });
  }
};

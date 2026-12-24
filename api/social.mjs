// OSINT Explorer: authenticated Bluesky post search.
// Set BLUESKY_HANDLE and BLUESKY_APP_PASSWORD as Vercel server-side secrets.
// Never include these credentials in client-side code or GitHub.

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store'
  }
});

export default {
  async fetch(request) {
    if (request.method !== 'GET') return json({ error: 'GET only' }, 405);
    const q = (new URL(request.url).searchParams.get('q') || '').trim();
    if (q.length < 2 || q.length > 180) {
      return json({ error: 'Enter a search term between 2 and 180 characters.' }, 400);
    }

    const handle = process.env.BLUESKY_HANDLE;
    const password = process.env.BLUESKY_APP_PASSWORD;
    if (!handle || !password) {
      return json({ error: 'Bluesky credentials are not configured in Vercel.' }, 503);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const login = await fetch('https://bsky.social/xrpc/com.atproto.server.createSession', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'accept': 'application/json' },
        body: JSON.stringify({ identifier: handle, password }),
        signal: controller.signal
      });
      if (!login.ok) {
        return json({ error: `Bluesky authentication failed (HTTP ${login.status}). Check your handle and app password.` }, 503);
      }
      const session = await login.json();
      if (!session.accessJwt) return json({ error: 'Bluesky did not return a session token.' }, 503);

      const params = new URLSearchParams({ q, sort: 'latest', limit: '25' });
      const response = await fetch(`https://bsky.social/xrpc/app.bsky.feed.searchPosts?${params}`, {
        headers: { 'authorization': `Bearer ${session.accessJwt}`, 'accept': 'application/json' },
        signal: controller.signal
      });
      if (!response.ok) {
        return json({ error: `Bluesky search returned HTTP ${response.status}.` }, 503);
      }
      const data = await response.json();
      const posts = (Array.isArray(data.posts) ? data.posts : []).map(p => {
        const author = p.author?.handle || '';
        const id = (p.uri || '').split('/').pop() || '';
        return {
          author,
          text: String(p.record?.text || '').slice(0, 1000),
          createdAt: p.record?.createdAt || p.indexedAt || '',
          url: author && id
            ? `https://bsky.app/profile/${encodeURIComponent(author)}/post/${encodeURIComponent(id)}`
            : ''
        };
      }).filter(p => p.url && p.text);
      return json({ posts });
    } catch (error) {
      return json({ error: 'Could not complete Bluesky search. Try again later.' }, 503);
    } finally {
      clearTimeout(timer);
    }
  }
};

// A stand-in for the Zernio calls Post Desk makes (docs read 2026-12-24): create, update, delete, look up and retry a post.
// posts: Map id -> { body, status, url, error }. state.lose: the next create is saved but its answer never arrives. state.fail: answer this status.
import http from 'node:http';

export function fakeZernio(key = 'test-key') {
  const log = [], posts = new Map(), keys = new Map(), state = { fail: 0, lose: false, reject: '' };
  let n = 0;
  const print = (b) => JSON.stringify([b.platforms[0].accountId, b.content, b.mediaItems ?? []]);
  const show = (id) => { const p = posts.get(id); return { _id: id, content: p.body.content, status: p.status, scheduledFor: p.body.scheduledFor,
    platforms: [{ platform: p.body.platforms[0].platform, status: p.status === 'scheduled' ? 'pending' : p.status, platformSpecificData: p.body.platforms[0].platformSpecificData, ...(p.url && { platformPostUrl: p.url }), ...(p.error && { errorMessage: p.error }) }], mediaItems: p.body.mediaItems }; };
  const status = (b) => (b.isDraft ? 'draft' : new Date(b.scheduledFor) <= new Date() ? 'published' : 'scheduled');
  const server = http.createServer(async (req, res) => {
    let raw = ''; for await (const c of req) raw += c;
    const body = raw ? JSON.parse(raw) : null, [, , , id, tail] = new URL(req.url, 'http://x').pathname.split('/');
    const send = (s, j) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); };
    log.push({ method: req.method, id, tail, body, key: req.headers['idempotency-key'] });
    if (req.headers.authorization !== 'Bearer ' + key) return send(401, { error: 'Unauthorized' });
    if (state.fail) return send(state.fail, { error: 'down' });
    if (req.method === 'POST' && !id) {
      const k = req.headers['idempotency-key'];
      if (k && keys.has(k)) return send(200, { post: posts.has(keys.get(k)) ? show(keys.get(k)) : { _id: keys.get(k), status: 'scheduled' } });
      if (state.reject) return send(400, { error: state.reject });
      const twin = [...posts].find(([, p]) => print(p.body) === print(body));
      if (twin) return send(409, { error: 'This exact content is already scheduled', code: 'duplicate_content', details: { existingPostId: twin[0] } });
      const made = 'z' + ++n; posts.set(made, { body, status: status(body) }); if (k) keys.set(k, made);
      if (state.lose) { state.lose = false; return req.socket.destroy(); }
      return send(201, { post: show(made) });
    }
    const p = posts.get(id);
    if (!p) return send(404, { error: 'Post not found' });
    if (req.method === 'GET') return send(200, { post: show(id) });
    if (p.status === 'published') return send(400, { error: 'Published posts cannot be changed', code: 'invalid_resource_state' });
    if (req.method === 'DELETE') { posts.delete(id); return send(200, { message: 'Post deleted successfully' }); }
    if (tail === 'retry') { p.status = 'published'; p.url = 'https://live/' + id; delete p.error; return send(200, { post: show(id) }); }
    if (state.reject) return send(400, { error: state.reject });
    Object.assign(p.body, body); if ('isDraft' in body) p.status = status(p.body);
    send(200, { post: show(id) });
  });
  return { server, log, posts, state };
}

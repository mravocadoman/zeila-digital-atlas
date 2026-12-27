// A stand-in for the Zernio calls Post Desk makes (docs read 2026-12-24): create, update, delete, look up and retry a post.
// posts: Map id -> { body, status, url, error }; a test may set any status of the real one (publishing, cancelled…). state.lose: the next create is
// saved but its answer never arrives. state.losePut: the same for the next update. state.fail: answer this status. state.failOn: only for this method. state.reject: refuse the text.
// state.loose: the account came loose, which an update answers with 404 too.
// dms: Map id -> an automation that answers a comment (comment-automations). It waits for a post by postId, or answers one that is out by the
// network's own id. state.failAt: fail only 'posts' or 'comment-automations'. state.loseDm, state.rejectDm: as for a post.
import http from 'node:http';

const ACCOUNTS = { facebook: '6aea59096a9b93d45b932f73', instagram: '6aea5a7f4852e070c49e3d09', linkedin: '6aea59d52f4c6a11c0bc9821' }; // Mārketinga Skola's

export function fakeZernio(key = 'test-key', now = () => new Date()) {
  const log = [], posts = new Map(), dms = new Map(), keys = new Map(), state = { fail: 0, failOn: '', failAt: '', loseDm: false, rejectDm: '', noInbox: false, lose: false, losePut: false, reject: '', loose: false };
  let n = 0;
  const print = (b) => JSON.stringify([b.platforms[0].accountId, b.content, b.mediaItems ?? []]);
  const show = (id) => { const p = posts.get(id); return { _id: id, content: p.body.content, status: p.status, scheduledFor: p.body.scheduledFor,
    platforms: [{ platform: p.body.platforms[0].platform, status: p.status === 'scheduled' ? 'pending' : p.status, platformSpecificData: p.body.platforms[0].platformSpecificData, ...(p.status === 'published' && { platformPostId: 'live-' + id }), ...(p.url && { platformPostUrl: p.url }), ...(p.error && { errorMessage: p.error }) }], mediaItems: p.body.mediaItems }; };
  const status = (b) => (b.isDraft ? 'draft' : b.publishNow || new Date(b.scheduledFor) <= now() ? 'published' : 'scheduled');
  const server = http.createServer(async (req, res) => {
    let raw = ''; for await (const c of req) raw += c;
    const body = raw ? JSON.parse(raw) : null, [, , what, id, tail] = new URL(req.url, 'http://x').pathname.split('/');
    const send = (s, j) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); };
    log.push({ method: req.method, what, id, tail, body, key: req.headers['idempotency-key'] });
    if (req.headers.authorization !== 'Bearer ' + key) return send(401, { error: 'Unauthorized' });
    if (state.fail && (!state.failOn || state.failOn === req.method) && (!state.failAt || state.failAt === what)) return send(state.fail, { error: 'down' });
    if (what === 'comment-automations') {
      if (state.noInbox) return send(403, { error: 'Inbox access required. Switch to pay-per-account billing', code: 'INBOX_REQUIRED', trialAvailable: false }); // the real answer on 2026-12-24
      if (req.method === 'GET') return send(200, { success: true, automations: [...dms].map(([k, a]) => ({ id: k, ...a })) });
      if (id && !dms.has(id)) return send(404, { error: 'Automation not found' });
      if (req.method === 'DELETE') { dms.delete(id); return send(200, { success: true }); }
      if (state.rejectDm) return send(400, { error: state.rejectDm });
      const a = { ...dms.get(id), ...body }, net = Object.keys(ACCOUNTS).find((k) => ACCOUNTS[k] === a.accountId);
      if (id && (body.profileId || body.accountId)) return send(400, { error: 'accountId cannot be changed' });
      if ('postId' in body || 'platformPostId' in body) { a.postId = body.postId; a.platformPostId = body.platformPostId; a.postTitle = body.postTitle; }
      if (!a.name || !a.profileId || !net) return send(400, { error: 'profileId, accountId and name are required' });
      if (net === 'linkedin' ? !a.commentReply || a.dmMessage || a.buttons || a.publicReplyPolicy : !a.dmMessage) return send(400, { error: 'Wrong fields for ' + net });
      if (a.postId && posts.get(a.postId)?.status !== 'scheduled') return send(400, { error: 'postId is for a post that is not out yet' });
      if (a.platformPostId && [...dms].some(([k, o]) => k !== id && o.platformPostId === a.platformPostId)) return send(409, { error: 'An active automation already exists for this post' });
      const made = id || 'dm' + ++n; dms.set(made, a);
      if (state.loseDm) { state.loseDm = false; return req.socket.destroy(); }
      return send(200, { success: true, automation: { id: made } });
    }
    if (req.method === 'POST' && !id) {
      const k = req.headers['idempotency-key'];
      if (k && keys.has(k)) return send(200, { post: posts.has(keys.get(k)) ? show(keys.get(k)) : { _id: keys.get(k), status: 'scheduled' } });
      if (state.reject) return send(400, { error: state.reject });
      const twin = [...posts].find(([, p]) => print(p.body) === print(body));
      if (twin) return send(409, { error: 'This exact content is already scheduled', code: 'duplicate_content', details: { existingPostId: twin[0] } });
      const made = 'z' + ++n; posts.set(made, { body, status: status(body), ...(body.publishNow && { url: 'https://live/' + made }) }); if (k) keys.set(k, made);
      if (state.lose) { state.lose = false; return req.socket.destroy(); }
      return send(201, { post: show(made) });
    }
    const p = posts.get(id);
    if (!p) return send(404, { error: 'Post not found' });
    if (req.method === 'GET') return send(200, { post: show(id) });
    if (p.status === 'published') return send(400, { error: 'Published posts cannot be changed', code: 'invalid_resource_state' });
    if (req.method === 'DELETE') { posts.delete(id); return send(200, { message: 'Post deleted successfully' }); }
    if (state.loose) return send(404, { error: 'Account not found', code: 'account_not_found' });
    if (tail === 'retry') { p.status = 'published'; p.url = 'https://live/' + id; delete p.error; return send(200, { post: show(id) }); }
    if (state.reject) return send(400, { error: state.reject });
    // The docs do not say what happens to a thread or a first comment that an update leaves out. The worst case: they stay.
    const kept = p.body.platforms[0].platformSpecificData; Object.assign(p.body, body); if (body.platforms && kept) p.body.platforms = [{ ...body.platforms[0], platformSpecificData: { ...kept, ...body.platforms[0].platformSpecificData } }];
    if ('isDraft' in body) p.status = status(p.body);
    if (state.losePut) { state.losePut = false; return req.socket.destroy(); }
    send(200, { post: show(id) });
  });
  return { server, log, posts, dms, state };
}

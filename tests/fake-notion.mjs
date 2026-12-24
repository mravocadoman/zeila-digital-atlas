// A stand-in for the Notion API calls public/api/_import.php makes (docs read 2026-12-23, version 2026-12-01).
// rows: [{ id, source, props: { Name, "Day Type", ... }, text }]. As the real one does: a query sends only the title unless filter_properties names the rest.
import http from 'node:http';

const TYPES = { Name: 'title', Date: 'date', 'Day Type': 'select', Goal: 'select', Format: 'select', 'Hook type': 'select', CTA: 'select', 'Jev score': 'number', 'Topic Angle': 'rich_text', 'Jev notes': 'rich_text', Idea: 'title', Status: 'select', Notes: 'rich_text', Verdict: 'rich_text', 'Your words': 'rich_text' };
const typeOf = (k) => TYPES[k] || 'checkbox';
function prop(k, v) {
  const type = typeOf(k);
  if (type === 'title' || type === 'rich_text') return { type, [type]: v ? [{ type: 'text', plain_text: v }] : [] };
  if (type === 'date') return { type, date: v ? { start: v, end: null } : null };
  if (type === 'select') return { type, select: v ? { name: v } : null };
  if (type === 'number') return { type, number: v ?? null };
  return { type, checkbox: !!v };
}

export function fakeNotion(rows, token = 'test-token') {
  const log = [], state = { fail: 0 };
  const show = (r, only) => ({ object: 'page', id: r.id, parent: { type: 'data_source_id', data_source_id: r.source },
    properties: Object.fromEntries((only || Object.keys({ ...TYPES, ...r.props })).map((k) => [k, prop(k, r.props[k])])) });
  const server = http.createServer(async (req, res) => {
    let raw = ''; for await (const c of req) raw += c;
    const body = raw ? JSON.parse(raw) : null, u = new URL(req.url, 'http://x');
    const send = (status, j) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); };
    const bad = (status, code) => send(status, { object: 'error', status, code, message: code });
    log.push({ method: req.method, path: u.pathname, body });
    if (state.fail) return bad(state.fail, 'service_unavailable');
    if (req.headers.authorization !== 'Bearer ' + token) return bad(401, 'unauthorized');
    if (req.headers['notion-version'] !== '2026-12-01') return bad(400, 'missing_version');
    if (req.method === 'POST' && /^\/v1\/data_sources\/[^/]+\/query$/.test(u.pathname)) {
      const source = u.pathname.split('/')[3], only = u.searchParams.getAll('filter_properties');
      const pass = (r) => (body.filter?.and ?? []).every((f) => (f.select ? !!r.props[f.property] : !!r.props[f.property] === f.checkbox.equals));
      const all = rows.filter((r) => r.source === source && pass(r)).sort((a, b) => (a.props.Date || '9').localeCompare(b.props.Date || '9'));
      const from = Number(body.start_cursor || 0), to = from + body.page_size;
      return send(200, { object: 'list', results: all.slice(from, to).map((r) => show(r, only.length ? only : Object.keys(r.props).filter((k) => typeOf(k) === 'title'))), has_more: to < all.length, next_cursor: to < all.length ? String(to) : null });
    }
    const [, , , id, tail] = u.pathname.split('/');
    const r = rows.find((x) => x.id.replaceAll('-', '') === (id || '').replaceAll('-', ''));
    if (!r) return bad(404, 'object_not_found');
    if (!tail && req.method === 'GET') return send(200, show(r));
    if (!tail && req.method === 'PATCH') {
      for (const [k, v] of Object.entries(body.properties)) r.props[k] = v.title ? v.title.map((t) => t.text.content).join('') : v.date ? v.date.start : v.checkbox;
      return send(200, show(r));
    }
    const md = (extra) => send(200, { object: 'page_markdown', id: r.id, markdown: r.text, truncated: false, unknown_block_ids: [], ...extra });
    if (tail === 'markdown' && req.method === 'GET') return u.searchParams.get('markdown_version') === 'v2' ? (md(), state.onText?.()) : bad(400, 'validation_error');
    if (tail === 'markdown' && req.method === 'PATCH') {
      if (body.markdown_version !== 'v2' || body.type !== 'update_content') return bad(400, 'validation_error');
      const ups = body.update_content.content_updates, hit = ups.filter((x) => r.text.split(x.old_str).length === 2);
      if (!hit.length) return bad(400, 'validation_error');
      for (const x of hit) r.text = r.text.split(x.old_str).join(x.new_str);
      return md(hit.length < ups.length ? { warnings: [{ code: 'no_match', message: 'no match' }] } : {});
    }
    bad(400, 'invalid_request_url');
  });
  return { server, log, state, rows };
}

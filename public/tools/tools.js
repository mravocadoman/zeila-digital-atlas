// Every page under /tools that shows the list or a framed tool: who is signed in, what they may see, and signing the tool in.
// The sign-in itself is /api/desk.php. The other half of the messages is tools-session.ts in the store platform and in Invoices.
(async () => {
  const post = async (b) => {
    try { const r = await fetch('/api/desk.php', { method: 'POST', body: JSON.stringify(b) }); return { ...(await r.json().catch(() => ({}))), status: r.status }; } catch { return { status: 0 }; }
  };
  const app = document.body.dataset.app, frame = document.querySelector('iframe'), login = '/tools/claude-os/login?to=' + (app || 'tools');
  const me = await post({ do: 'me' });
  if (me.status === 401) return location.replace(login);
  if (me.owner === false && app !== 'video') return location.replace('/tools/video');
  // No answer from the server: show everything, each tool still has its own sign-in.
  if (me.owner !== false) document.querySelectorAll('[data-owner]').forEach((e) => { e.hidden = false; });

  let left = false;
  const leave = async () => { if (left) return; left = true; await post({ do: 'logout', here: true }); location.replace(login); };
  const out = document.getElementById('out');
  out.hidden = me.status !== 200;
  if (!frame) { out.onclick = leave; return; }

  const origin = new URL(frame.dataset.src).origin;
  addEventListener('message', async (e) => {
    if (e.origin !== origin || left) return; // a tool that reloads after its sign-out must not get straight back in
    if (e.data?.type === 'tools-signed-out') leave();
    // Also from the tool's own tab, opened with "New tab".
    if (e.data?.type === 'tools-sign-in-request') e.source.postMessage({ type: 'tools-sign-in', token_hash: (await post({ do: 'pass', app })).token_hash ?? null }, origin);
  });
  // The tool ends its own session first and says so; if it does not answer, leave anyway.
  out.onclick = () => { frame.contentWindow.postMessage({ type: 'tools-sign-out' }, origin); setTimeout(leave, 3000); };
  frame.src = frame.dataset.src;
})();

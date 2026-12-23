// What a spoken sentence means to Desk. Shared by the page and test.mjs.
// A command has to be the whole sentence, so talk in the room never clears a question.
const NUM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const FREE = [
  ['park', /^(?:park|save|add)(?: (?:an?|the|this))? ?(?:new )?(?:idea|note)?[:, ]+(.+)/i],
  ['answer', /^(?:answer|reply)(?: with)?[:, ]+(.+)/i],
  ['ask', /^(?:ask claude|tell claude|new session|start a session)(?: to| about| for)?[:, ]+(.+)/i],
];
const LATER = "((snooze|move|remind me|leave)( it| this| that)?( to| until| for)? ?)?";
const WORDS = {
  next: /^(next|skip)( it| one| question)?$/,
  back: /^((go )?back|previous)( one| question)?$/,
  repeat: /^(repeat|again|read|say)( it| that| this)?( again)?$/,
  more: /^(more|details?|context|tell me more|what happened|why)$/,
  done: /^((mark (it|this|that)( as)?|it'?s|that'?s|this is) )?done$|^clear( it| this| that)?$/,
  tomorrow: new RegExp(`^${LATER}tomorrow$`),
  week: new RegExp(`^${LATER}next week$`),
  archive: /^archive( it| this| that| the session)?$/,
  open: /^open( it| this| that| the session| session)?$/,
  undo: /^undo( it| that)?$/,
  routines: /^(how are )?(the |my )?routines$/,
  brief: /^(brief me|briefing|status|what'?s (waiting|up|new)|start over)$/,
  help: /^(help|commands|what can i say)$/,
  stop: /^(stop|quiet|goodbye|bye|that'?s all|thank you|thanks|voice off|stop (voice|listening))$/,
};

export function command(said) {
  const t = said.trim().replace(/’/g, "'").replace(/^((ok|okay|hey|please|desk|um|uh)[, ]+)+/i, '').replace(/([ ,]+please)?[.!?, ]*$/i, '');
  for (const [c, re] of FREE) { const m = t.match(re); if (m) return [c, m[1][0].toUpperCase() + m[1].slice(1)]; }
  const s = t.toLowerCase();
  for (const c in WORDS) if (WORDS[c].test(s)) return [c];
  const m = s.match(/^(?:go to |open |read )?(?:number|question) (\w+)$/), n = m && (+m[1] || NUM.indexOf(m[1]) + 1);
  return n ? ['number', n] : [''];
}

// Text as it should be said: no addresses, no code marks, and short enough to listen to.
export function plain(t) {
  t = t.replace(/https?:\/\/\S+/g, 'the link').replace(/[`*_#[\]]+/g, ' ')
    .replace(/\b(\d+) (h|min)\b/g, (_, n, u) => n + (u === 'h' ? ' hour' : ' minute') + (n === '1' ? '' : 's')).replace(/\s+/g, ' ').trim();
  return t.length > 420 ? t.slice(0, 420).replace(/\s\S*$/, '') + '. The rest is on the screen.' : t;
}

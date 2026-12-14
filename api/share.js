// GET /r/<code> (rewritten to /api/share?code=<code>): serves index.html with personal og/twitter tags.
import { parseCode, computeResult, duelVerdict } from '../lib/height.js';

export const config = { runtime: 'edge' };

const esc = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Replace the content="..." of one specific tag (matched by its attribute), nothing else.
function setMeta(html, attr, name, value) {
  const re = new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`);
  return html.replace(re, (_, a, b) => a + esc(value) + b);
}

export default async function handler(request) {
  const url = new URL(request.url);
  const code = (url.searchParams.get('code') || '').toLowerCase();
  const parsed = parseCode(code);
  const r = parsed ? computeResult(parsed) : null;
  if (!r) return Response.redirect(new URL('/', url.origin).toString(), 302);

  // duel: /d/<a>/<b> arrives as ?code=<a>&vs=<b>
  const vsCode = (url.searchParams.get('vs') || '').toLowerCase();
  let rb = null;
  if (vsCode) {
    const pb = parseCode(vsCode);
    rb = pb ? computeResult(pb) : null;
    if (!rb) return Response.redirect(new URL('/', url.origin).toString(), 302);
  }

  const origin = url.origin;
  const res = await fetch(`${origin}/index.html`);
  if (!res.ok) return Response.redirect(new URL('/', url.origin).toString(), 302);
  let html = await res.text();

  let title = r.sentence;
  const tail = r.tail[0].toUpperCase() + r.tail.slice(1);
  let desc = `${Math.round(r.height)} cm · ${tail} ${r.oneInText} · ${r.tier}. How rare is your height?`;
  let image = `${origin}/api/og?c=${r.code}`;
  let page = `${origin}/r/${r.code}`;
  if (rb) {
    const v = duelVerdict(r, rb);
    title = `Height duel: ${Math.round(r.height)} cm vs ${Math.round(rb.height)} cm`;
    desc = (v.winner === 'draw' ? 'Dead heat.' : (v.winner === 'a' ? 'Challenger' : 'Rival') + ' wins: rarer by ' + v.ratioText + '.') +
      ` ${r.shareText} ${r.direction.toLowerCase()} vs ${rb.shareText} ${rb.direction.toLowerCase()}. Who has the rarer height?`;
    image = `${origin}/api/og?c=${r.code}&vs=${rb.code}`;
    page = `${origin}/d/${r.code}/${rb.code}`;
  } else if (url.searchParams.has('duel')) {
    title = `Height duel: can you beat ${Math.round(r.height)} cm?`;
  }

  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'name', 'twitter:title', title);
  html = setMeta(html, 'property', 'og:description', desc);
  html = setMeta(html, 'name', 'twitter:description', desc);
  html = setMeta(html, 'property', 'og:image', image);
  html = setMeta(html, 'name', 'twitter:image', image);
  html = setMeta(html, 'property', 'og:url', page);
  html = html.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, (_, a, b) => a + esc(page) + b);

  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=86400',
    },
  });
}

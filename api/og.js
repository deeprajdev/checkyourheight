// Manga-style share card. GET /api/og?c=168m-wb[&size=post]
// Landscape 1200x630 by default (link previews), size=post gives 1080x1350 (download/share).
// No JSX: elements are plain { type, props } objects, which Satori accepts.
// @vercel/og 1.0.3's Node build calls require() and reads hb.wasm from __dirname, which plain ES modules lack.
// Provide both before loading it; hb.wasm ships at the function root via vercel.json includeFiles.
import { createRequire } from 'node:module';
globalThis.require ??= createRequire(import.meta.url);
globalThis.__dirname ??= process.cwd();
const { ImageResponse } = await import('@vercel/og');
import { parseCode, computeResult, duelVerdict, fmtCm, oneInShort } from '../lib/height.js';


const INK = '#0a0a0a';
const PAPER = '#fbfbf8';
const GREY = '#d2d2cc';
const MID = '#6d6d68';

// ---- tiny element helpers -------------------------------------------------
const flat = (c) => c.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false);
// div: display:flex by default (Satori needs it for >1 child)
function h(type, style, ...children) {
  const kids = flat(children);
  return { type, props: { style: { display: 'flex', ...style }, children: kids.length === 1 ? kids[0] : kids } };
}
// svg and its shapes: plain attributes
function s(type, attrs, ...children) {
  const kids = flat(children);
  const props = { ...attrs };
  if (kids.length) props.children = kids.length === 1 ? kids[0] : kids;
  return { type, props };
}

// ---- fonts (Satori needs TTF/OTF; an old UA makes Google Fonts serve .ttf) ----
const FONT_CSS =
  'https://fonts.googleapis.com/css2?family=Sora:wght@800;900&family=Inter:wght@700;800';
let fontsPromise = null;
async function fetchFonts() {
  const css = await (
    await fetch(FONT_CSS, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534.54 (KHTML, like Gecko) Safari/534.54' } })
  ).text();
  // css is split into unicode-range subsets; the "latin" subset covers everything on the card
  const faces = [...css.matchAll(/\/\*\s*latin\s*\*\/\s*@font-face\s*{([^}]*)}/g)].map((m) => m[1]);
  const out = [];
  for (const body of faces) {
    const name = /font-family:\s*'?([^;']+)'?/.exec(body)?.[1]?.trim();
    const weight = Number(/font-weight:\s*(\d+)/.exec(body)?.[1]);
    const url = /src:\s*url\(([^)]+)\)/.exec(body)?.[1]?.replace(/['"]/g, '');
    if (!name || !weight || !url) continue;
    const res = await fetch(url);
    if (!res.ok) continue;
    out.push({ name, weight, style: 'normal', data: await res.arrayBuffer() });
  }
  if (!out.length) throw new Error('no fonts parsed');
  return out;
}
function loadFonts() {
  if (!fontsPromise) {
    fontsPromise = fetchFonts().catch(() => {
      fontsPromise = null; // retry next request
      return [];
    });
  }
  return fontsPromise;
}

// ---- svg pieces -------------------------------------------------------------
// Focus (speed) lines radiating from a centre, as thin wedges.
function focusLines(w, hgt, cx, cy, count = 44) {
  const R = Math.hypot(w, hgt);
  const r0 = Math.min(w, hgt) * 0.2;
  const shapes = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.07 * (i % 3);
    const half = 0.003 + 0.007 * ((i * 7) % 5) / 4; // varying thickness
    const p = (r, ang) => `${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`;
    const r1 = r0 + 40 * ((i * 5) % 4);
    shapes.push(s('polygon', { points: `${p(r1, a - half * 0.2)} ${p(R, a - half)} ${p(R, a + half)} ${p(r1, a + half * 0.2)}`, fill: INK }));
  }
  return s('svg', { width: w, height: hgt, viewBox: `0 0 ${w} ${hgt}`, style: { position: 'absolute', left: 0, top: 0, opacity: 0.2 } }, shapes);
}

function burstPoints(cx, cy, rOut, rIn, spikes) {
  const pts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? rOut : rIn;
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
}

// Comic sound-effect starburst with two lines of text.
function starburst(S, line1, line2, rotate) {
  const pad = 10;
  const c = S / 2;
  const rOut = c - pad - 8;
  const rIn = rOut * 0.8;
  const pts = burstPoints(c, c, rOut, rIn, 16);
  const shadowPts = burstPoints(c + 9, c + 9, rOut, rIn, 16);
  const fs1 = Math.round(S * 0.118);
  const fs2 = Math.round(Math.min(S * 0.23, (S * 0.7) / (line2.length * 0.7)));
  return h(
    'div',
    { position: 'relative', width: S, height: S, transform: `rotate(${rotate}deg)` },
    s('svg', { width: S, height: S, viewBox: `0 0 ${S} ${S}`, style: { position: 'absolute', left: 0, top: 0 } },
      s('polygon', { points: shadowPts, fill: INK }),
      s('polygon', { points: pts, fill: PAPER, stroke: INK, 'stroke-width': Math.max(6, Math.round(S * 0.026)), 'stroke-linejoin': 'round' })),
    h('div', { position: 'absolute', left: 0, top: 0, width: S, height: S, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: INK },
      h('div', { fontFamily: 'Sora', fontWeight: 900, fontSize: fs1, letterSpacing: 2, lineHeight: 1 }, line1),
      h('div', { fontFamily: 'Sora', fontWeight: 900, fontSize: fs2, lineHeight: 1, marginTop: 4 }, line2)),
  );
}

function banner(text, fs, height, rotate) {
  return h('div', {
    height, alignItems: 'center', justifyContent: 'center', padding: `0 ${Math.round(fs * 0.8)}px`, background: INK, color: PAPER,
    fontFamily: 'Sora', fontWeight: 900, fontSize: fs, letterSpacing: 1, transform: `rotate(${rotate}deg)`,
    boxShadow: `${Math.round(fs * 0.2)}px ${Math.round(fs * 0.2)}px 0 ${MID}`,
  }, text);
}

function panel({ label, value, sub }, o) {
  const border = o.post ? 6 : 4;
  const off = o.post ? 8 : 5;
  const base = { border: `${border}px solid ${INK}`, background: PAPER, boxShadow: `${off}px ${off}px 0 ${INK}` };
  if (o.post) {
    return h('div', { ...base, flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '14px 8px', height: 150 },
      h('div', { fontFamily: 'Inter', fontWeight: 800, fontSize: 22, letterSpacing: 2, color: MID }, label),
      h('div', { fontFamily: 'Sora', fontWeight: 900, fontSize: o.valFs(value), color: INK, marginTop: 6, textAlign: 'center', lineHeight: 1.05 }, value),
      sub ? h('div', { fontFamily: 'Inter', fontWeight: 800, fontSize: 26, color: INK, marginTop: 4 }, sub) : null);
  }
  return h('div', { ...base, width: 400, height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px' },
    h('div', { fontFamily: 'Inter', fontWeight: 800, fontSize: 16, letterSpacing: 2, color: MID }, label),
    h('div', { fontFamily: 'Sora', fontWeight: 900, fontSize: o.valFs(value + (sub ? ' · ' + sub : '')), color: INK }, value + (sub ? ' · ' + sub : '')));
}

// ---- the card ----------------------------------------------------------------
function buildCard(r, post) {
  const W = post ? 1080 : 1200;
  const H = post ? 1350 : 630;
  const inset = 24;
  const off = 14;
  const bw = post ? 12 : 10;
  const footerH = post ? 84 : 54;
  const fw = W - inset * 2 - bw * 2; // frame inner width
  const fh = H - inset * 2 - bw * 2;
  const halftone = {
    backgroundColor: PAPER,
    backgroundImage: 'radial-gradient(circle at 5px 5px, rgba(10,10,10,0.22) 1.8px, rgba(10,10,10,0) 2.3px)',
    backgroundSize: '10px 10px',
  };

  // content ----------------------------------------------------------------
  const generic = !r;
  const tierText = generic ? 'FIND YOUR HEIGHT TWIN' : r.tier.toUpperCase();
  const sentence = generic
    ? 'SLIDE YOUR HEIGHT. SEE HOW YOU RANK IN YOUR COUNTRY OR THE WORLD.'
    : r.sentence.toUpperCase();
  const burst1 = generic ? 'TOP' : r.tail.toUpperCase();
  const burst2 = generic ? '1%?' : `1 IN ${oneInShort(r.oneInX)}`;
  const stats = generic
    ? [
        { label: 'STEP 1', value: 'PICK YOUR HEIGHT' },
        { label: 'STEP 2', value: 'SEE YOUR RANK' },
        { label: 'STEP 3', value: 'FIND YOUR TWIN' },
      ]
    : [
        { label: 'HEIGHT', value: `${Math.round(r.height)} CM`, sub: r.feetInches },
        { label: 'VS AVG', value: `${r.diff >= 0 ? '+' : ''}${fmtCm(r.diff)} CM` },
        { label: 'GROUP MEAN', value: `${fmtCm(r.mean)} CM` },
      ];

  // the hero: big % or the generic title
  const numStr = generic ? '' : r.shareText;
  const numMax = post ? 300 : 230;
  const numW = post ? 920 : 600;
  // Sora 900 width estimate in em: digits ~0.7, '.' ~0.32, '%' ~1.0
  const est = [...numStr].reduce((a, ch) => a + (ch === '%' ? 1.0 : ch === '.' ? 0.32 : 0.7), 0);
  const numFs = generic ? 0 : Math.floor(Math.min(numMax, numW / est));
  const titleFs = post ? 124 : 86;

  const numBoxH = post ? 380 : 270;
  const bannerH = post ? 86 : 58;
  const bannerFs = post ? Math.min(46, Math.floor(900 / (tierText.length * 0.78))) : Math.min(30, Math.floor(580 / (tierText.length * 0.78)));

  const hero = generic
    ? h('div', { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Sora', fontWeight: 900, fontSize: titleFs, lineHeight: 0.98, color: INK, textAlign: 'center', textShadow: `${Math.round(titleFs / 15)}px ${Math.round(titleFs / 15)}px 0 ${GREY}` },
        h('div', {}, 'HOW RARE'), h('div', {}, 'IS YOUR'), h('div', {}, 'HEIGHT?'))
    : h('div', { fontFamily: 'Sora', fontWeight: 900, fontSize: numFs, lineHeight: 1, color: INK, textShadow: `${Math.round(numFs / 28)}px ${Math.round(numFs / 28)}px 0 ${GREY}`, letterSpacing: -2 }, numStr);

  const sentWidth = post ? 880 : 640;
  // shrink long audiences ("WOMEN IN SAINT VINCENT AND THE GRENADINES") so the sentence stays within two lines
  const sentFs = Math.max(20, Math.min(post ? 44 : 28, Math.floor((2 * sentWidth) / (sentence.length * 0.8))));
  const sentEl = h('div', { width: sentWidth, justifyContent: 'center', textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: sentFs, lineHeight: 1.2, letterSpacing: 1, color: INK }, sentence);

  const valFs = (v) => (post ? Math.min(42, Math.floor(250 / (String(v).length * 0.72))) : Math.min(26, Math.floor(230 / (String(v).length * 0.72))));
  const pOpt = { post, valFs };

  let main;
  let lines;
  if (post) {
    const cy = 40 + bannerH + 14 + numBoxH / 2;
    lines = focusLines(fw, fh, fw / 2, cy, 48);
    main = h('div', { flexDirection: 'column', alignItems: 'center', width: fw, height: fh - footerH, paddingTop: 40, justifyContent: 'flex-start' },
      banner(tierText, bannerFs, bannerH, -3),
      h('div', { height: numBoxH, width: fw, alignItems: 'center', justifyContent: 'center', marginTop: 14 }, hero),
      sentEl,
      h('div', { marginTop: 26 }, starburst(320, burst1, burst2, -6)),
      h('div', { width: 960, gap: 22, marginTop: 30, flexDirection: 'row' }, stats.map((st) => panel(st, pOpt))));
  } else {
    const leftW = 680;
    const cx = leftW / 2;
    const cy = 30 + bannerH + 8 + numBoxH / 2;
    lines = focusLines(fw, fh, cx, cy, 44);
    main = h('div', { flexDirection: 'row', width: fw, height: fh - footerH },
      h('div', { flexDirection: 'column', alignItems: 'center', width: leftW, paddingTop: 30 },
        banner(tierText, bannerFs, bannerH, -3),
        h('div', { height: numBoxH, width: leftW, alignItems: 'center', justifyContent: 'center', marginTop: 8 }, hero),
        sentEl),
      h('div', { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: fw - leftW, gap: 14 },
        starburst(236, burst1, burst2, -6),
        h('div', { flexDirection: 'column', gap: 12, marginTop: 4 }, stats.map((st) => panel(st, pOpt)))));
  }

  const footer = h('div', {
    position: 'absolute', left: 0, bottom: 0, width: fw, height: footerH, background: INK, color: PAPER,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: post ? '0 36px' : '0 28px',
  },
    h('div', { fontFamily: 'Sora', fontWeight: 900, fontSize: post ? 34 : 22, letterSpacing: 3 }, 'HEIGHT TWIN'),
    h('div', { fontFamily: 'Inter', fontWeight: 700, fontSize: post ? 24 : 17 }, 'checkyourheight.vercel.app · how rare is yours?'));

  const frame = h('div', {
    position: 'absolute', left: inset, top: inset, width: W - inset * 2, height: H - inset * 2,
    border: `${bw}px solid ${INK}`, overflow: 'hidden', ...halftone,
  }, lines, main, footer);

  return h('div', { position: 'relative', width: W, height: H, ...halftone },
    h('div', { position: 'absolute', left: inset + off, top: inset + off, width: W - inset * 2, height: H - inset * 2, background: INK }),
    frame);
}


// ---- the duel card (c=<a>&vs=<b>) -------------------------------------------------
// Jagged edge from p0 to p1 as polyline points; `axis` is the direction the teeth poke ('x' or 'y').
function jaggedEdge(p0, p1, axis, amp, n = 16) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let x = p0[0] + (p1[0] - p0[0]) * t;
    let y = p0[1] + (p1[1] - p0[1]) * t;
    const j = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * amp * (0.55 + 0.45 * (((i * 7) % 3) / 2));
    if (axis === 'x') x += j; else y += j;
    pts.push([x, y]);
  }
  return pts;
}
const ptsStr = (a) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

function duelSide(r, label, ink, o) {
  const fg = ink ? PAPER : INK;
  const shadow = ink ? '#4a4a46' : GREY;
  const num = String(Math.round(r.height));
  const audience = r.audience.toUpperCase();
  const shareLine = `${r.direction.toUpperCase()} THAN ${r.shareText}`; // "TALLER THAN 59%"
  const shareFs = Math.min(o.share, Math.floor(o.w / (shareLine.length * 0.78)));
  const audFs = Math.max(o.audMin, Math.min(o.aud, Math.floor(o.w / (audience.length * 0.62))));
  return h('div', { position: 'absolute', left: o.x, top: o.y, width: o.w, flexDirection: 'column', alignItems: 'center', color: fg },
    h('div', { background: ink ? PAPER : INK, color: ink ? INK : PAPER, fontFamily: 'Sora', fontWeight: 900, fontSize: o.tag, letterSpacing: 2, padding: `${Math.round(o.tag * 0.3)}px ${Math.round(o.tag * 0.8)}px`, transform: `rotate(${ink ? 2 : -2}deg)` }, label),
    h('div', { fontFamily: 'Sora', fontWeight: 900, fontSize: o.num, lineHeight: 1, letterSpacing: -4, marginTop: o.gap, textShadow: `${Math.round(o.num / 30)}px ${Math.round(o.num / 30)}px 0 ${shadow}` }, num),
    h('div', { fontFamily: 'Inter', fontWeight: 800, fontSize: o.sub, letterSpacing: 2 }, `CM · ${r.feetInches}`),
    h('div', { fontFamily: 'Sora', fontWeight: 900, fontSize: shareFs, lineHeight: 1, marginTop: o.gap, textAlign: 'center', justifyContent: 'center' }, shareLine),
    h('div', { border: `4px solid ${fg}`, padding: '6px 16px', marginTop: o.gap, fontFamily: 'Sora', fontWeight: 900, fontSize: o.rar }, r.rarityText),
    h('div', { fontFamily: 'Inter', fontWeight: 800, fontSize: audFs, letterSpacing: 1, marginTop: Math.round(o.gap * 0.6), textAlign: 'center', justifyContent: 'center' }, audience));
}

function buildDuelCard(a, b, post) {
  const W = post ? 1080 : 1200;
  const H = post ? 1350 : 630;
  const inset = 24, off = 14, bw = post ? 12 : 10;
  const footerH = post ? 84 : 54;
  const fw = W - inset * 2 - bw * 2;
  const fh = H - inset * 2 - bw * 2;
  const halftone = {
    backgroundColor: PAPER,
    backgroundImage: 'radial-gradient(circle at 5px 5px, rgba(10,10,10,0.22) 1.8px, rgba(10,10,10,0) 2.3px)',
    backgroundSize: '10px 10px',
  };
  const v = duelVerdict(a, b);

  // the dark half and its jagged edge
  let edge, inkPoly, shadowPoly;
  if (post) {
    edge = jaggedEdge([0, fh * 0.42], [fw, fh * 0.39], 'y', 16);
    inkPoly = [...edge, [fw, fh], [0, fh]];
    shadowPoly = inkPoly.map((p) => [p[0], p[1] - 12]);
  } else {
    edge = jaggedEdge([fw * 0.58, 0], [fw * 0.42, fh], 'x', 16);
    inkPoly = [...edge, [fw, fh], [fw, 0]];
    shadowPoly = inkPoly.map((p) => [p[0] - 12, p[1]]);
  }
  const bg = s('svg', { width: fw, height: fh, viewBox: `0 0 ${fw} ${fh}`, style: { position: 'absolute', left: 0, top: 0 } },
    s('polygon', { points: ptsStr(shadowPoly), fill: GREY }),
    s('polygon', { points: ptsStr(inkPoly), fill: INK }));
  const lines = focusLines(fw, fh, fw / 2, post ? fh * 0.405 : fh * 0.45, 44);

  const sideBase = post
    ? { w: 760, tag: 30, num: 150, sub: 30, share: 46, rar: 32, aud: 26, audMin: 18, gap: 10 }
    : { w: 400, tag: 22, num: 140, sub: 24, share: 40, rar: 28, aud: 20, audMin: 14, gap: 12 };
  let left, right;
  if (post) {
    const x = (fw - sideBase.w) / 2;
    left = duelSide(a, 'CHALLENGER', false, { ...sideBase, x, y: 22 });
    right = duelSide(b, 'RIVAL', true, { ...sideBase, x, y: 640 });
  } else {
    left = duelSide(a, 'CHALLENGER', false, { ...sideBase, x: 24, y: 30 });
    right = duelSide(b, 'RIVAL', true, { ...sideBase, x: fw - sideBase.w - 24, y: 30 });
  }

  const S = post ? 190 : 200;
  const burst = h('div', { position: 'absolute', left: fw / 2 - S / 2, top: (post ? fh * 0.405 : fh * 0.42) - S / 2 }, starburst(S, 'HEIGHT', 'VS', -8));

  const wtext = v.winner === 'draw' ? 'DRAW' : `${v.winner === 'a' ? 'CHALLENGER' : 'RIVAL'} WINS · RARER BY ${v.ratioText}`;
  const wfs = Math.min(post ? 46 : 32, Math.floor((post ? 900 : 640) / (wtext.length * 0.8)));
  const wh = post ? 84 : 58;
  const win = h('div', { position: 'absolute', left: 0, width: fw, bottom: footerH + (post ? 22 : 16), justifyContent: 'center' },
    h('div', {
      height: wh, alignItems: 'center', justifyContent: 'center', padding: `0 ${Math.round(wfs * 0.8)}px`, background: PAPER, color: INK,
      border: `${post ? 7 : 5}px solid ${INK}`, fontFamily: 'Sora', fontWeight: 900, fontSize: wfs, letterSpacing: 1, transform: 'rotate(-2deg)',
      boxShadow: `${post ? 10 : 7}px ${post ? 10 : 7}px 0 ${MID}`,
    }, wtext));

  const footer = h('div', {
    position: 'absolute', left: 0, bottom: 0, width: fw, height: footerH, background: INK, color: PAPER,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: post ? '0 36px' : '0 28px',
  },
    h('div', { fontFamily: 'Sora', fontWeight: 900, fontSize: post ? 34 : 22, letterSpacing: 3 }, 'HEIGHT TWIN'),
    h('div', { fontFamily: 'Inter', fontWeight: 700, fontSize: post ? 24 : 17 }, 'checkyourheight.vercel.app · duel a friend'));

  const frame = h('div', {
    position: 'absolute', left: inset, top: inset, width: W - inset * 2, height: H - inset * 2,
    border: `${bw}px solid ${INK}`, overflow: 'hidden', ...halftone,
  }, lines, bg, left, right, burst, win, footer);

  return h('div', { position: 'relative', width: W, height: H, ...halftone },
    h('div', { position: 'absolute', left: inset + off, top: inset + off, width: W - inset * 2, height: H - inset * 2, background: INK }),
    frame);
}

export async function GET(request) {
  const url = new URL(request.url);
  const post = url.searchParams.get('size') === 'post';
  const parsed = parseCode(url.searchParams.get('c'));
  const result = parsed ? computeResult(parsed) : null;
  const vsParsed = parseCode(url.searchParams.get('vs'));
  const vsResult = result && vsParsed ? computeResult(vsParsed) : null;
  const fonts = await loadFonts();
  return new ImageResponse(vsResult ? buildDuelCard(result, vsResult, post) : buildCard(result, post), {
    width: post ? 1080 : 1200,
    height: post ? 1350 : 630,
    fonts: fonts.length ? fonts : undefined,
    headers: {
      'cache-control': fonts.length ? 'public, max-age=31536000, immutable' : 'public, max-age=60',
    },
  });
}

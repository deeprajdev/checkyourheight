// TEMPORARY diagnostics for the card renderer on Vercel. Remove after fixing.
import fs from 'node:fs';
import path from 'node:path';
export async function GET() {
  const out = { cwd: process.cwd(), node: process.version, errors: [] };
  const onErr = e => out.errors.push(String(e && (e.stack || e.message) || e).slice(0, 800));
  process.on('unhandledRejection', onErr);
  process.on('uncaughtException', onErr);
  try { out.cwdFiles = fs.readdirSync(process.cwd()).slice(0, 40); } catch (e) { out.cwdFiles = String(e); }
  for (const p of ['hb.wasm', 'api/hb.wasm', 'node_modules/harfbuzzjs/hb.wasm', 'node_modules/@vercel/og/dist/resvg.wasm']) {
    out['exists:' + p] = fs.existsSync(path.join(process.cwd(), p));
  }
  try {
    const { ImageResponse } = await import('@vercel/og');
    const r = new ImageResponse({ type: 'div', props: { style: { display: 'flex', fontSize: 40 }, children: 'hi' } }, { width: 200, height: 100 });
    out.bytes = (await r.arrayBuffer()).byteLength;
  } catch (e) { onErr(e); }
  await new Promise(r => setTimeout(r, 300));
  return Response.json(out);
}

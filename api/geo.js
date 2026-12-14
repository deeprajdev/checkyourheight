// GET /api/geo: the visitor's country (ISO-2, uppercase) from Vercel's edge, or null. Used to preselect "Compare with".
export const config = { runtime: 'edge' };

export default function handler(request) {
  return new Response(JSON.stringify({ country: request.headers.get('x-vercel-ip-country') || null }), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'private, no-store',
    },
  });
}

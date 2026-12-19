/*
 * Worker for املاک آریا (static SPA + media).
 * The static asset binding does not answer HTTP Range requests, so video
 * seeking (the scroll-driven hero) would not work. This worker adds Range
 * support for audio/video files and serves everything else from ASSETS.
 */

function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return null;
  const [, rawStart, rawEnd] = match;
  if (rawStart === '' && rawEnd === '') return null;
  let start;
  let end;
  if (rawStart === '') {
    // Suffix range: last N bytes.
    const suffix = parseInt(rawEnd, 10);
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = parseInt(rawStart, 10);
    end = rawEnd === '' ? size - 1 : Math.min(parseInt(rawEnd, 10), size - 1);
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= size || start > end) {
    return { invalid: true };
  }
  return { start, end };
}

export default {
  async fetch(request, env) {
    const range = request.headers.get('Range');
    const method = request.method;

    if (range && (method === 'GET' || method === 'HEAD')) {
      const asset = await env.ASSETS.fetch(request);
      const type = asset.headers.get('Content-Type') || '';
      const isMedia = type.startsWith('video/') || type.startsWith('audio/');

      if (asset.ok && isMedia) {
        const buffer = await asset.arrayBuffer();
        const size = buffer.byteLength;
        const parsed = parseRange(range, size);

        if (parsed && parsed.invalid) {
          return new Response(null, {
            status: 416,
            headers: { 'Content-Range': `bytes */${size}`, 'Accept-Ranges': 'bytes' },
          });
        }

        if (parsed) {
          const chunk = buffer.slice(parsed.start, parsed.end + 1);
          const headers = new Headers();
          headers.set('Content-Type', type);
          headers.set('Content-Length', String(chunk.byteLength));
          headers.set('Content-Range', `bytes ${parsed.start}-${parsed.end}/${size}`);
          headers.set('Accept-Ranges', 'bytes');
          headers.set('Cache-Control', 'public, max-age=31536000, immutable');
          return new Response(method === 'HEAD' ? null : chunk, { status: 206, headers });
        }
      }
      return asset;
    }

    const response = await env.ASSETS.fetch(request);
    const type = response.headers.get('Content-Type') || '';
    if (type.startsWith('video/') || type.startsWith('audio/')) {
      const headers = new Headers(response.headers);
      headers.set('Accept-Ranges', 'bytes');
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    }
    return response;
  },
};

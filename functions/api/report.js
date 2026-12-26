const ALLOWED_HOST = 'o4509522489835520.ingest.us.sentry.io';
const ALLOWED_PROJECT_ID = '4512664566890496';
const MAX_BODY_BYTES = 5 * 1024 * 1024;

function getCorsHeaders(origin) {
  const allowed =
    origin === 'https://blakegames.pages.dev' ||
    origin === 'https://staging.blakegames.pages.dev' ||
    origin === 'https://dev.blakegames.pages.dev' ||
    origin === 'https://ryanmerrillmba.github.io' ||
    (typeof origin === 'string' && /^https:\/\/[a-z0-9-]+\.blakegames\.pages\.dev$/i.test(origin));

  return {
    'Access-Control-Allow-Origin': allowed ? origin : 'https://blakegames.pages.dev',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

export async function onRequestOptions({ request }) {
  const origin = request.headers.get('Origin') || '';
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

export async function onRequestPost({ request }) {
  const origin = request.headers.get('Origin') || '';
  const corsHeaders = getCorsHeaders(origin);

  try {
    const buffer = await request.arrayBuffer();
    if (!buffer || buffer.byteLength === 0) {
      return new Response(JSON.stringify({ error: 'Empty payload' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (buffer.byteLength > MAX_BODY_BYTES) {
      return new Response(JSON.stringify({ error: 'Payload too large' }), {
        status: 413,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const bytes = new Uint8Array(buffer);
    let newlineIndex = bytes.indexOf(0x0a);
    if (newlineIndex === -1) newlineIndex = bytes.length;
    const headerLine = new TextDecoder('utf-8').decode(bytes.subarray(0, newlineIndex));
    const header = JSON.parse(headerLine);

    if (!header || typeof header.dsn !== 'string') {
      return new Response(JSON.stringify({ error: 'Missing DSN header' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const dsnUrl = new URL(header.dsn);
    const projectId = dsnUrl.pathname.replace(/^\/+/, '');
    if (dsnUrl.hostname !== ALLOWED_HOST || projectId !== ALLOWED_PROJECT_ID) {
      return new Response(JSON.stringify({ error: 'Invalid project DSN' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const upstreamUrl = `https://${ALLOWED_HOST}/api/${ALLOWED_PROJECT_ID}/envelope/`;
    const upstreamRes = await fetch(upstreamUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-sentry-envelope',
      },
      body: bytes,
    });

    const upstreamBody = await upstreamRes.text();
    return new Response(upstreamBody, {
      status: upstreamRes.status,
      headers: {
        ...corsHeaders,
        'Content-Type': upstreamRes.headers.get('Content-Type') || 'application/json',
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Tunnel error' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
}

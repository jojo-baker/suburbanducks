// ads.txt, built from the ADSENSE_CLIENT environment variable so no publisher id lives in the
// repo. Without it, the file is empty (valid; just means no authorised sellers yet).
import type { APIRoute } from 'astro';
import { ADSENSE_CLIENT } from '../config/env';

export const GET: APIRoute = () => {
  const pub = ADSENSE_CLIENT.replace(/^ca-/, '');
  const body = pub ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n` : '';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

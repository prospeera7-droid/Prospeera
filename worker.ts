import { onRequestPost } from './functions/api/contact';

interface Fetcher {
  fetch(input: Request | URL | string, init?: RequestInit): Promise<Response>;
}

interface RateLimiterBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

interface WorkerEnv {
  ASSETS: Fetcher;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  SEND_RATE_LIMITER?: RateLimiterBinding;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';

    if (pathname === '/api/contact') {
      if (request.method === 'POST') {
        return onRequestPost({ request, env });
      }
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: { Allow: 'POST, OPTIONS' },
        });
      }
      return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
        status: 405,
        headers: {
          'Content-Type': 'application/json',
          Allow: 'POST, OPTIONS',
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};

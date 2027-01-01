interface RateLimiterBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

interface CloudflareEnv {
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  SEND_RATE_LIMITER?: RateLimiterBinding;
}

interface PagesContext {
  request: Request;
  env: CloudflareEnv;
}

interface ValidatedContact {
  name: string;
  email: string;
  service?: string;
  software?: string;
  message: string;
}

interface ValidationIssue {
  path: string[];
  message: string;
}

const CALENDLY_URL = 'https://calendly.com/prospeera7';
const ADMIN_NOTIFY_EMAIL = 'prospeera7@gmail.com';
const DEFAULT_FROM_EMAIL = 'onboarding@resend.dev';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY_BYTES = 32 * 1024; // 32 KB

const ALLOWED_ORIGIN_HOSTS = new Set([
  'prospeera.com',
  'www.prospeera.com',
  'prospeera.prospeera7.workers.dev',
]);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  // Allow same-origin requests without an Origin header (e.g., direct server checks)
  if (!origin) return true;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = new URL(request.url).host.toLowerCase();

    if (originHost === requestHost) return true;
    if (ALLOWED_ORIGIN_HOSTS.has(originHost)) return true;
    if (originHost.endsWith('.pages.dev')) return true;
    if (originHost.startsWith('localhost:') || originHost === 'localhost') return true;
    if (originHost.startsWith('127.0.0.1:') || originHost === '127.0.0.1') return true;

    return false;
  } catch {
    return false;
  }
}

function validateContactPayload(
  raw: unknown
):
  | { ok: true; spam: true }
  | { ok: true; spam: false; data: ValidatedContact }
  | { ok: false; issues: ValidationIssue[] } {
  if (typeof raw !== 'object' || raw === null) {
    return {
      ok: false,
      issues: [{ path: [], message: 'Invalid JSON request body.' }],
    };
  }

  const input = raw as Record<string, unknown>;

  // Hidden honeypot trap: real users leave this empty, bots fill it.
  if (typeof input.website === 'string' && input.website.trim().length > 0) {
    return { ok: true, spam: true };
  }

  const issues: ValidationIssue[] = [];

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (name.length < 2) {
    issues.push({ path: ['name'], message: 'Name must be at least 2 characters.' });
  } else if (name.length > 120) {
    issues.push({ path: ['name'], message: 'Name must be 120 characters or less.' });
  }

  const email = typeof input.email === 'string' ? input.email.trim() : '';
  if (!email || !EMAIL_REGEX.test(email)) {
    issues.push({ path: ['email'], message: 'Please enter a valid email address.' });
  } else if (email.length > 254) {
    issues.push({ path: ['email'], message: 'Email must be 254 characters or less.' });
  }

  let service: string | undefined;
  if (input.service !== undefined) {
    if (typeof input.service !== 'string') {
      issues.push({ path: ['service'], message: 'Service must be a string.' });
    } else {
      const trimmed = input.service.trim();
      if (trimmed.length > 120) {
        issues.push({ path: ['service'], message: 'Service must be 120 characters or less.' });
      } else {
        service = trimmed;
      }
    }
  }

  let software: string | undefined;
  if (input.software !== undefined) {
    if (typeof input.software !== 'string') {
      issues.push({ path: ['software'], message: 'Software must be a string.' });
    } else {
      const trimmed = input.software.trim();
      if (trimmed.length > 120) {
        issues.push({ path: ['software'], message: 'Software must be 120 characters or less.' });
      } else {
        software = trimmed;
      }
    }
  }

  const message = typeof input.message === 'string' ? input.message.trim() : '';
  if (message.length < 10) {
    issues.push({ path: ['message'], message: 'Message must be at least 10 characters.' });
  } else if (message.length > 3000) {
    issues.push({ path: ['message'], message: 'Message must be 3000 characters or less.' });
  }

  if (issues.length > 0) {
    return { ok: false, issues };
  }

  return {
    ok: true,
    spam: false,
    data: { name, email, service, software, message },
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function sendResendEmail(
  apiKey: string,
  payload: {
    from: string;
    to: string[];
    reply_to?: string;
    subject: string;
    html: string;
  }
): Promise<boolean> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    console.error(`Resend API error (${response.status}):`, errorText);
    return false;
  }

  return true;
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  // 1. Block cross-origin spam posts from untrusted sites
  if (!isAllowedOrigin(context.request)) {
    return jsonResponse({ error: 'Forbidden origin.' }, 403);
  }

  // 2. Enforce optional Cloudflare Rate Limiting binding if configured
  if (context.env.SEND_RATE_LIMITER) {
    const clientIp =
      context.request.headers.get('CF-Connecting-IP') ||
      context.request.headers.get('X-Forwarded-For') ||
      'unknown';
    try {
      const { success } = await context.env.SEND_RATE_LIMITER.limit({ key: clientIp });
      if (!success) {
        return jsonResponse({ error: 'Too many requests. Please try again in a minute.' }, 429);
      }
    } catch (rateError) {
      console.warn('Rate limiter check failed:', rateError);
    }
  }

  // 3. Cap request body size (32 KB)
  const contentLengthHeader = context.request.headers.get('Content-Length');
  if (contentLengthHeader && Number(contentLengthHeader) > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Request payload too large.' }, 413);
  }

  let rawText: string;
  try {
    rawText = await context.request.text();
  } catch {
    return jsonResponse([{ path: [], message: 'Invalid request body.' }], 400);
  }

  if (new TextEncoder().encode(rawText).length > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Request payload too large.' }, 413);
  }

  let rawBody: unknown;
  try {
    rawBody = JSON.parse(rawText);
  } catch {
    return jsonResponse([{ path: [], message: 'Invalid JSON request body.' }], 400);
  }

  const validation = validateContactPayload(rawBody);
  if (!validation.ok) {
    return jsonResponse(validation.issues, 400);
  }

  // Silently accept honeypot-flagged bot submissions without sending emails
  if (validation.spam) {
    return jsonResponse({
      message: 'Message received successfully!',
      emailConfigured: true,
      adminEmailSent: false,
      autoReplySent: false,
    });
  }

  try {
    const { name, email, service, software, message } = validation.data;
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeService = service ? escapeHtml(service) : '';
    const safeSoftware = software ? escapeHtml(software) : '';
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');
    const firstName = escapeHtml(name.split(/\s+/)[0] || name);

    const apiKey = context.env.RESEND_API_KEY?.trim();
    const fromEmail = context.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;

    let adminEmailSent = false;
    let autoReplySent = false;

    if (apiKey) {
      const [adminResult, replyResult] = await Promise.allSettled([
        sendResendEmail(apiKey, {
          from: fromEmail,
          to: [ADMIN_NOTIFY_EMAIL],
          reply_to: email,
          subject: `New Prospeera Lead: ${name}${service ? ` (${service})` : ''}`,
          html: `
            <div style="font-family: Arial, sans-serif; color: #145D99; line-height: 1.6;">
              <h2 style="margin-bottom: 12px;">New Contact Form Submission</h2>
              <p><strong>Name:</strong> ${safeName}</p>
              <p><strong>Email:</strong> ${safeEmail}</p>
              ${safeService ? `<p><strong>Service Needed:</strong> ${safeService}</p>` : ''}
              ${safeSoftware ? `<p><strong>Primary Software:</strong> ${safeSoftware}</p>` : ''}
              <p><strong>Message:</strong><br />${safeMessage}</p>
              <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
              <p style="font-size: 13px; color: #4b5563;">
                Manage this lead in your private admin dashboard at <code>/admin</code>.
              </p>
            </div>
          `,
        }),
        sendResendEmail(apiKey, {
          from: fromEmail,
          to: [email],
          subject: 'We received your message — Prospeera',
          html: `
            <div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.6; max-width: 560px;">
              <h2 style="color: #145D99; margin-bottom: 12px;">Thank you for reaching out, ${firstName}!</h2>
              <p>
                We have received your inquiry${safeService ? ` regarding <strong>${safeService}</strong>` : ''} and our team will respond within <strong>1 business day</strong>.
              </p>
              <p>
                <strong>Want to skip the wait?</strong> Pick a convenient 20-minute consultation slot directly on our calendar:
              </p>
              <p style="margin: 24px 0;">
                <a
                  href="${CALENDLY_URL}"
                  style="background-color: #FF3131; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 9999px; font-weight: bold; display: inline-block;"
                >
                  Book a 20-Minute Call
                </a>
              </p>
              <p style="font-size: 14px; color: #4b5563;">
                You can also reach us directly at <a href="mailto:info@prospeera.com" style="color: #145D99;">info@prospeera.com</a> or WhatsApp/phone at <strong>+91 7046292214</strong>.
              </p>
              <p style="margin-top: 24px; color: #145D99; font-weight: bold;">
                — Team Prospeera<br />
                <span style="font-weight: normal; font-size: 13px; color: #6b7280;">Operating Behind the Numbers</span>
              </p>
            </div>
          `,
        }),
      ]);

      if (adminResult.status === 'fulfilled') {
        adminEmailSent = adminResult.value;
      } else {
        console.error('Error sending admin alert email via Resend:', adminResult.reason);
      }

      if (replyResult.status === 'fulfilled') {
        autoReplySent = replyResult.value;
      } else {
        console.error('Error sending prospect auto-reply email via Resend:', replyResult.reason);
      }
    } else {
      console.warn('[Prospeera] RESEND_API_KEY not configured — skipping email notifications.');
    }

    return jsonResponse({
      message: 'Message received successfully!',
      emailConfigured: Boolean(apiKey),
      adminEmailSent,
      autoReplySent,
    });
  } catch (error) {
    console.error('Unexpected error in /api/contact:', error);
    return jsonResponse({ error: 'Internal Server Error' }, 500);
  }
}

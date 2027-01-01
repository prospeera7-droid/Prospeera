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
const SITE_URL = 'https://prospeera.com';
const LOGO_URL = `${SITE_URL}/logo.png`;
const ADMIN_URL = `${SITE_URL}/admin`;
const PUBLIC_EMAIL = 'info@prospeera.com';
const PHONE_DISPLAY = '+91 7046292214';
const WHATSAPP_URL = 'https://wa.me/917046292214';
const LINKEDIN_URL = 'https://www.linkedin.com/company/prospeera/';
const OFFICE_ADDRESS = 'I-202 ShreeDhar Sparsh, Ahmedabad, Gujarat, India 382418';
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
    text: string;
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

function wrapEmailLayout(preheader: string, innerHtml: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light" />
    <title>Prospeera</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F4F7FA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1E293B;-webkit-font-smoothing:antialiased;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${preheader}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F4F7FA;padding:28px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background-color:#145D99;height:5px;line-height:5px;font-size:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:24px 32px 18px 32px;border-bottom:1px solid #EEF2F6;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="left" valign="middle">
                      <a href="${SITE_URL}" style="text-decoration:none;display:inline-block;">
                        <img src="${LOGO_URL}" alt="Prospeera" width="144" style="display:block;width:144px;height:auto;border:0;" />
                      </a>
                    </td>
                    <td align="right" valign="middle" style="font-size:12px;color:#64748B;font-weight:500;">
                      Operating Behind the Numbers
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 30px 32px;">
                ${innerHtml}
              </td>
            </tr>
            <tr>
              <td style="background-color:#F8FAFC;border-top:1px solid #EEF2F6;padding:20px 32px;text-align:center;">
                <p style="margin:0 0 8px 0;font-size:12px;font-weight:600;color:#145D99;letter-spacing:0.02em;">
                  NDA-Protected &nbsp;&middot;&nbsp; U.S. GAAP Aligned &nbsp;&middot;&nbsp; QuickBooks &middot; Xero &middot; Zoho Books &middot; Tally
                </p>
                <p style="margin:0 0 8px 0;font-size:12px;color:#64748B;line-height:1.5;">
                  ${OFFICE_ADDRESS}
                </p>
                <p style="margin:0;font-size:12px;color:#64748B;">
                  <a href="${SITE_URL}" style="color:#145D99;text-decoration:none;font-weight:500;">prospeera.com</a>
                  &nbsp;&middot;&nbsp;
                  <a href="mailto:${PUBLIC_EMAIL}" style="color:#145D99;text-decoration:none;">${PUBLIC_EMAIL}</a>
                  &nbsp;&middot;&nbsp;
                  <a href="${WHATSAPP_URL}" style="color:#145D99;text-decoration:none;">WhatsApp</a>
                  &nbsp;&middot;&nbsp;
                  <a href="${LINKEDIN_URL}" style="color:#145D99;text-decoration:none;">LinkedIn</a>
                </p>
              </td>
            </tr>
          </table>
          <p style="margin:14px 0 0 0;font-size:11px;color:#94A3B8;text-align:center;">
            &copy; ${new Date().getUTCFullYear()} Prospeera Global Accounting Pvt Ltd.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function capitalizeWord(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function buildAdminEmail(data: ValidatedContact): {
  subject: string;
  html: string;
  text: string;
} {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeService = data.service ? escapeHtml(data.service) : '';
  const safeSoftware = data.software ? escapeHtml(data.software) : '';
  const safeMessage = escapeHtml(data.message).replace(/\n/g, '<br />');
  const receivedAt = new Date().toUTCString();
  const replySubject = encodeURIComponent(`Re: Your Prospeera inquiry${data.service ? ` — ${data.service}` : ''}`);
  const mailtoHref = `mailto:${encodeURIComponent(data.email)}?subject=${replySubject}`;

  const badges = [
    safeService
      ? `<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 10px;border-radius:999px;background-color:#EFF6FF;border:1px solid #BFDBFE;color:#145D99;font-size:12px;font-weight:600;">${safeService}</span>`
      : '',
    safeSoftware
      ? `<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 10px;border-radius:999px;background-color:#FEF2F2;border:1px solid #FECACA;color:#B91C1C;font-size:12px;font-weight:600;">${safeSoftware}</span>`
      : '',
  ]
    .filter(Boolean)
    .join('');

  const innerHtml = `
    <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#FF3131;">
      New Contact Form Lead
    </p>
    <h1 style="margin:0 0 6px 0;font-size:24px;line-height:1.25;color:#0F172A;font-weight:700;">
      ${safeName}
    </h1>
    <p style="margin:0 0 18px 0;font-size:13px;color:#64748B;">
      Received ${escapeHtml(receivedAt)}
    </p>
    ${badges ? `<div style="margin:0 0 18px 0;">${badges}</div>` : ''}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;margin-bottom:20px;">
      <tr>
        <td style="padding:10px 14px;background-color:#F8FAFC;border-bottom:1px solid #E2E8F0;font-size:12px;font-weight:600;color:#475569;width:130px;">Email</td>
        <td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;font-size:14px;color:#0F172A;">
          <a href="mailto:${safeEmail}" style="color:#145D99;text-decoration:none;font-weight:500;">${safeEmail}</a>
        </td>
      </tr>
      ${safeService ? `<tr>
        <td style="padding:10px 14px;background-color:#F8FAFC;border-bottom:1px solid #E2E8F0;font-size:12px;font-weight:600;color:#475569;">Service Needed</td>
        <td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;font-size:14px;color:#0F172A;">${safeService}</td>
      </tr>` : ''}
      ${safeSoftware ? `<tr>
        <td style="padding:10px 14px;background-color:#F8FAFC;font-size:12px;font-weight:600;color:#475569;">Primary Software</td>
        <td style="padding:10px 14px;font-size:14px;color:#0F172A;">${safeSoftware}</td>
      </tr>` : ''}
    </table>
    <p style="margin:0 0 8px 0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;">
      Message
    </p>
    <div style="padding:16px 18px;background-color:#F8FAFC;border-left:4px solid #145D99;border-radius:6px;font-size:14px;line-height:1.65;color:#1E293B;margin-bottom:24px;">
      ${safeMessage}
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding-right:10px;">
          <a href="${mailtoHref}" style="display:inline-block;padding:12px 22px;border-radius:999px;background-color:#FF3131;color:#FFFFFF;font-size:14px;font-weight:600;text-decoration:none;">
            Reply to Prospect
          </a>
        </td>
        <td>
          <a href="${ADMIN_URL}" style="display:inline-block;padding:12px 22px;border-radius:999px;background-color:#145D99;color:#FFFFFF;font-size:14px;font-weight:600;text-decoration:none;">
            Open Lead Tracker
          </a>
        </td>
      </tr>
    </table>
  `;

  const subject = `New Prospeera Lead: ${data.name}${data.service ? ` (${data.service})` : ''}`;
  const preheader = escapeHtml(`New inquiry from ${data.name}${data.service ? ` for ${data.service}` : ''} — reply or manage it in /admin.`);
  const textLines = [
    'NEW PROSPEERA CONTACT FORM LEAD',
    `Received: ${receivedAt}`,
    '',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    data.service ? `Service Needed: ${data.service}` : null,
    data.software ? `Primary Software: ${data.software}` : null,
    '',
    'Message:',
    data.message,
    '',
    `Open Lead Tracker: ${ADMIN_URL}`,
  ].filter((line): line is string => line !== null);

  return {
    subject,
    html: wrapEmailLayout(preheader, innerHtml),
    text: textLines.join('\n'),
  };
}

function buildProspectEmail(data: ValidatedContact): {
  subject: string;
  html: string;
  text: string;
} {
  const firstNameRaw = capitalizeWord(data.name.split(/\s+/)[0] || data.name);
  const safeFirstName = escapeHtml(firstNameRaw);
  const safeService = data.service ? escapeHtml(data.service) : '';
  const safeSoftware = data.software ? escapeHtml(data.software) : '';
  const previewText =
    data.message.length > 220 ? `${data.message.slice(0, 220).trimEnd()}...` : data.message;
  const safePreview = escapeHtml(previewText).replace(/\n/g, '<br />');

  const summaryRows = [
    safeService
      ? `<tr><td style="padding:7px 0;font-size:13px;color:#64748B;width:120px;vertical-align:top;">Service</td><td style="padding:7px 0;font-size:13px;font-weight:600;color:#0F172A;">${safeService}</td></tr>`
      : '',
    safeSoftware
      ? `<tr><td style="padding:7px 0;font-size:13px;color:#64748B;width:120px;vertical-align:top;">Software</td><td style="padding:7px 0;font-size:13px;font-weight:600;color:#0F172A;">${safeSoftware}</td></tr>`
      : '',
    `<tr><td style="padding:7px 0;font-size:13px;color:#64748B;width:120px;vertical-align:top;">Message</td><td style="padding:7px 0;font-size:13px;color:#334155;line-height:1.55;">${safePreview}</td></tr>`,
  ]
    .filter(Boolean)
    .join('');

  const innerHtml = `
    <h1 style="margin:0 0 12px 0;font-size:24px;line-height:1.3;color:#145D99;font-weight:700;">
      Thank you for reaching out, ${safeFirstName}!
    </h1>
    <p style="margin:0 0 20px 0;font-size:15px;line-height:1.65;color:#334155;">
      We have received your inquiry${safeService ? ` regarding <strong style="color:#0F172A;">${safeService}</strong>` : ''} and our team will respond personally within <strong style="color:#0F172A;">1 business day</strong>.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;margin:0 0 22px 0;">
      <tr>
        <td style="padding:18px 20px;">
          <p style="margin:0 0 10px 0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#145D99;">
            Your Inquiry Summary
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            ${summaryRows}
          </table>
        </td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#EFF6FF;border:1px solid #BFDBFE;border-radius:10px;margin:0 0 24px 0;">
      <tr>
        <td style="padding:20px 22px;text-align:center;">
          <p style="margin:0 0 6px 0;font-size:16px;font-weight:700;color:#145D99;">
            Want to skip the wait?
          </p>
          <p style="margin:0 0 16px 0;font-size:14px;color:#334155;line-height:1.5;">
            Pick a convenient 20-minute consultation slot directly on our calendar—times adjust automatically to your timezone.
          </p>
          <a href="${CALENDLY_URL}" style="display:inline-block;padding:12px 26px;border-radius:999px;background-color:#FF3131;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;">
            Book a 20-Minute Call
          </a>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 12px 0;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#145D99;">
      What Happens Next
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px 0;">
      <tr>
        <td valign="top" style="width:28px;padding:4px 0;font-size:13px;font-weight:700;color:#FF3131;">01</td>
        <td style="padding:4px 0;font-size:14px;color:#334155;line-height:1.5;"><strong style="color:#0F172A;">We review your needs</strong> &mdash; Our operations lead checks your scope and software stack.</td>
      </tr>
      <tr>
        <td valign="top" style="width:28px;padding:4px 0;font-size:13px;font-weight:700;color:#FF3131;">02</td>
        <td style="padding:4px 0;font-size:14px;color:#334155;line-height:1.5;"><strong style="color:#0F172A;">20-minute discovery call</strong> &mdash; Align on workload, U.S. hours, and turnaround goals.</td>
      </tr>
      <tr>
        <td valign="top" style="width:28px;padding:4px 0;font-size:13px;font-weight:700;color:#FF3131;">03</td>
        <td style="padding:4px 0;font-size:14px;color:#334155;line-height:1.5;"><strong style="color:#0F172A;">Secure NDA-backed start</strong> &mdash; Dedicated support working inside your existing cloud platforms.</td>
      </tr>
    </table>
    <p style="margin:0 0 18px 0;font-size:14px;color:#475569;line-height:1.6;">
      Have a quick detail to add? Just reply directly to this email or reach us on
      <a href="${WHATSAPP_URL}" style="color:#145D99;text-decoration:none;font-weight:600;">WhatsApp</a>
      at <strong style="color:#0F172A;">${PHONE_DISPLAY}</strong>.
    </p>
    <p style="margin:0;font-size:14px;color:#145D99;font-weight:700;">
      Warm regards,<br />
      Team Prospeera
    </p>
  `;

  const preheader = escapeHtml(
    'Thanks for contacting Prospeera — book a 20-minute call now or expect our reply within 1 business day.'
  );
  const textLines = [
    `Thank you for reaching out, ${firstNameRaw}!`,
    '',
    `We have received your inquiry${data.service ? ` regarding ${data.service}` : ''} and will reply personally within 1 business day.`,
    '',
    'YOUR INQUIRY SUMMARY',
    data.service ? `Service: ${data.service}` : null,
    data.software ? `Software: ${data.software}` : null,
    `Message: ${previewText}`,
    '',
    'WANT TO SKIP THE WAIT?',
    `Book a 20-minute consultation call: ${CALENDLY_URL}`,
    '',
    'WHAT HAPPENS NEXT',
    '1. We review your needs — Our operations lead checks your scope and software stack.',
    '2. 20-minute discovery call — Align on workload, U.S. hours, and turnaround goals.',
    '3. Secure NDA-backed start — Dedicated support inside your existing cloud platforms.',
    '',
    `Reply to this email (${PUBLIC_EMAIL}) or call/WhatsApp us at ${PHONE_DISPLAY}.`,
    '',
    '— Team Prospeera',
    'Operating Behind the Numbers',
    SITE_URL,
  ].filter((line): line is string => line !== null);

  return {
    subject: 'We received your message — Prospeera',
    html: wrapEmailLayout(preheader, innerHtml),
    text: textLines.join('\n'),
  };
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
    const apiKey = context.env.RESEND_API_KEY?.trim();
    const fromEmail = context.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;

    let adminEmailSent = false;
    let autoReplySent = false;

    if (apiKey) {
      const adminEmail = buildAdminEmail(validation.data);
      const prospectEmail = buildProspectEmail(validation.data);

      try {
        adminEmailSent = await sendResendEmail(apiKey, {
          from: fromEmail,
          to: [ADMIN_NOTIFY_EMAIL],
          reply_to: validation.data.email,
          subject: adminEmail.subject,
          html: adminEmail.html,
          text: adminEmail.text,
        });
      } catch (adminError) {
        console.error('Error sending admin alert email via Resend:', adminError);
      }

      // Brief spacing to stay safely under Resend free-tier burst rate limits
      await new Promise((resolve) => setTimeout(resolve, 600));

      try {
        autoReplySent = await sendResendEmail(apiKey, {
          from: fromEmail,
          to: [validation.data.email],
          reply_to: PUBLIC_EMAIL,
          subject: prospectEmail.subject,
          html: prospectEmail.html,
          text: prospectEmail.text,
        });
      } catch (replyError) {
        console.error('Error sending prospect auto-reply email via Resend:', replyError);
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

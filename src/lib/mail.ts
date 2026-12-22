import "server-only";

/**
 * Sends transactional email through Resend (https://resend.com) when
 * RESEND_API_KEY is set. Without a key, emails are written to the server log
 * so nothing breaks during development.
 */
export interface Mail {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}

export function escape(s: unknown) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function mailLayout(title: string, body: string, brand = "Elhai Enterprise") {
  return `<!doctype html><html><body style="margin:0;background:#f4f5ef;font-family:Arial,Helvetica,sans-serif;color:#17241d">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 12px">
  <table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:14px;overflow:hidden">
  <tr><td style="background:#0c3b2a;color:#ffc233;padding:18px 24px;font-weight:800;letter-spacing:.08em">${escape(brand.toUpperCase())}</td></tr>
  <tr><td style="padding:26px 24px"><h1 style="font-size:20px;margin:0 0 14px">${escape(title)}</h1>${body}</td></tr>
  <tr><td style="padding:16px 24px;background:#f8f8f2;color:#647068;font-size:12px">This message was sent from the ${escape(brand)} website.</td></tr>
  </table></td></tr></table></body></html>`;
}

export function rowsTable(rows: [string, unknown][]) {
  return `<table cellpadding="6" style="border-collapse:collapse;font-size:14px;width:100%">${rows
    .filter(([, v]) => v !== "" && v != null)
    .map(
      ([k, v]) =>
        `<tr><td style="color:#647068;vertical-align:top;width:38%;border-bottom:1px solid #eee">${escape(k)}</td><td style="border-bottom:1px solid #eee;white-space:pre-wrap">${escape(v)}</td></tr>`,
    )
    .join("")}</table>`;
}

export async function sendMail(mail: Mail): Promise<boolean> {
  const to = (Array.isArray(mail.to) ? mail.to : [mail.to]).filter(Boolean);
  if (!to.length) return false;
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || "Elhai Enterprise <no-reply@example.com>";
  if (!key) {
    console.info(`[mail:dev] to=${to.join(",")} subject="${mail.subject}"`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject: mail.subject, html: mail.html, reply_to: mail.replyTo }),
    });
    if (!res.ok) console.error("[mail] send failed", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("[mail] send error", error);
    return false;
  }
}

import nodemailer from "nodemailer";
import { Resend } from "resend";

const FROM_ADDRESS = process.env.RESEND_FROM_EMAIL || "Fixure <onboarding@resend.dev>";

let cachedTransporter = null;

function getSmtpTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      service: (process.env.SMTP_HOST || "smtp.gmail.com").includes("gmail") ? "gmail" : undefined,
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_SECURE !== "false",
      auth: { user, pass },
    });
  }
  return cachedTransporter;
}

function getAppOrigin(req) {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/+$/, "")}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/+$/, "")}`;
  }
  if (req) {
    try {
      return new URL(req.url).origin;
    } catch {
      // ignore
    }
  }
  return "https://fixure-app.vercel.app";
}

function htmlToPlainText(title, html) {
  const stripped = String(html || "")
    .replace(/<a[^>]+href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi, "$2 ($1)")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return `${title}\n\n${stripped}\n\n--\nFixure — Good work. Right hands.\nLagos, Nigeria · https://fixure-app.vercel.app`;
}

function wrapHtml(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:24px 12px;background:#F8F7F2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#172B3A;">
  <div style="max-width:540px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:28px 24px;">
    <p style="margin:0 0 18px;font-size:18px;font-weight:700;color:#172B3A;">Fixure</p>
    <h1 style="margin:0 0 14px;font-size:20px;line-height:1.35;font-weight:700;color:#172B3A;">${title}</h1>
    <div style="font-size:15px;line-height:1.6;color:#334155;">${bodyHtml}</div>
    <hr style="border:none;border-top:1px solid #E2E8F0;margin:24px 0 16px;" />
    <p style="margin:0;font-size:12px;line-height:1.5;color:#64748B;">
      Fixure · Lagos, Nigeria. If you did not request this message, you can safely ignore it.
    </p>
  </div>
</body>
</html>`;
}

export async function sendTransactionalEmail({ to, subject, title, html, text }) {
  const renderedHtml = wrapHtml(title, html);
  const renderedText = text || htmlToPlainText(title, html);

  // 1. Primary: Gmail / custom SMTP — align From strictly with SMTP_USER so SPF/DKIM pass
  const transporter = getSmtpTransporter();
  if (transporter) {
    try {
      const smtpUser = process.env.SMTP_USER;
      const fromHeader = `Fixure <${smtpUser}>`;
      const info = await transporter.sendMail({
        from: fromHeader,
        replyTo: smtpUser,
        to: Array.isArray(to) ? to.join(", ") : to,
        subject,
        text: renderedText,
        html: renderedHtml,
        headers: {
          "X-Entity-Ref-ID": `fixure-${Date.now()}`,
        },
      });
      return { delivered: true, provider: "smtp", id: info.messageId };
    } catch (err) {
      console.error("[fixure-email] SMTP error:", err?.message || err);
      // Fall through to Resend if configured
    }
  }

  // 2. Fallback: Resend
  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    try {
      const resend = new Resend(apiKey);
      const { data, error } = await resend.emails.send({
        from: FROM_ADDRESS,
        to: Array.isArray(to) ? to : [to],
        subject,
        text: renderedText,
        html: renderedHtml,
      });
      if (error) {
        console.error("[fixure-email] Resend error:", error.message || error);
        return { delivered: false, provider: "resend", error: error.message };
      }
      return { delivered: true, provider: "resend", id: data?.id };
    } catch (err) {
      console.error("[fixure-email] Unexpected Resend error:", err?.message || err);
      return { delivered: false, provider: "resend", error: err?.message };
    }
  }

  console.info(`[fixure-email:dry-run] to=${to} subject="${subject}"`);
  return { delivered: false, provider: "console" };
}

export async function sendVerificationEmail({ to, firstName, token, req }) {
  const verifyUrl = `${getAppOrigin(req)}/verify-email?token=${encodeURIComponent(token)}`;
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";
  return sendTransactionalEmail({
    to,
    subject: "Confirm your Fixure account email",
    title: `Confirm your email address`,
    text: `${greeting}\n\nThanks for creating a Fixure account. Please confirm your email address by opening this link:\n${verifyUrl}\n\nThis link expires in 24 hours.`,
    html: `
      <p style="margin:0 0 14px;">${greeting}</p>
      <p style="margin:0 0 18px;">Thanks for creating a Fixure account. Please confirm your email address using the button below.</p>
      <p style="margin:20px 0;">
        <a href="${verifyUrl}" style="display:inline-block;background:#1D9A8A;color:#FFFFFF;text-decoration:none;font-weight:600;padding:11px 22px;border-radius:8px;">
          Confirm email address
        </a>
      </p>
      <p style="margin:0;font-size:13px;color:#64748B;">This link expires in 24 hours.</p>
    `,
  });
}

export async function sendPasswordResetEmail({ to, firstName, token, req }) {
  const resetUrl = `${getAppOrigin(req)}/reset-password?token=${encodeURIComponent(token)}`;
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";
  return sendTransactionalEmail({
    to,
    subject: "Reset your Fixure password",
    title: "Reset your password",
    text: `${greeting}\n\nWe received a request to reset your Fixure password. Open this link to choose a new password:\n${resetUrl}\n\nThis link is single-use and expires in 60 minutes.`,
    html: `
      <p style="margin:0 0 14px;">${greeting}</p>
      <p style="margin:0 0 18px;">We received a request to reset your Fixure password. Use the button below to choose a new one.</p>
      <p style="margin:20px 0;">
        <a href="${resetUrl}" style="display:inline-block;background:#172B3A;color:#FFFFFF;text-decoration:none;font-weight:600;padding:11px 22px;border-radius:8px;">
          Choose a new password
        </a>
      </p>
      <p style="margin:0;font-size:13px;color:#64748B;">This link is single-use and expires in 60 minutes.</p>
    `,
  });
}

export async function sendPasswordChangedEmail({ to, firstName }) {
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";
  return sendTransactionalEmail({
    to,
    subject: "Your Fixure password was updated",
    title: "Password updated",
    text: `${greeting}\n\nYour Fixure account password was just updated and previous sessions were signed out. If this wasn't you, reset your password immediately.`,
    html: `<p style="margin:0;">${greeting} Your Fixure account password was just updated and all previous sessions were signed out. If this wasn't you, please reset your password immediately.</p>`,
  });
}

export async function sendBookingNotificationEmail({ to, subject, title, message, bookingId, req }) {
  const appUrl = getAppOrigin(req);
  return sendTransactionalEmail({
    to,
    subject,
    title,
    text: `${message}${bookingId ? `\n\nBooking reference: ${bookingId}` : ""}\n\nOpen Fixure: ${appUrl}/login`,
    html: `
      <p style="margin:0 0 14px;">${message}</p>
      ${bookingId ? `<p style="margin:0 0 14px;font-size:13px;color:#64748B;">Booking reference: <strong>${bookingId}</strong></p>` : ""}
      <p style="margin:20px 0;">
        <a href="${appUrl}/login" style="display:inline-block;background:#1D9A8A;color:#FFFFFF;text-decoration:none;font-weight:600;padding:10px 20px;border-radius:8px;">
          Open Fixure
        </a>
      </p>
    `,
  });
}

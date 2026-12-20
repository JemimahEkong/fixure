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
  return "http://localhost:3000";
}

function wrapHtml(title, bodyHtml) {
  return `
    <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#F8F7F2;padding:32px 16px;color:#172B3A;">
      <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:2px solid #172B3A;border-radius:20px;padding:28px;">
        <div style="font-size:20px;font-weight:800;letter-spacing:-0.02em;color:#172B3A;">
          Fixure <span style="color:#1D9A8A;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;margin-left:6px;">Good work. Right hands.</span>
        </div>
        <h1 style="margin:20px 0 12px;font-size:22px;line-height:1.3;color:#172B3A;">${title}</h1>
        <div style="font-size:15px;line-height:1.6;color:#334155;">${bodyHtml}</div>
        <hr style="border:none;border-top:1px dashed #CBD5E1;margin:24px 0;" />
        <p style="margin:0;font-size:12px;color:#64748B;">
          Sent by Fixure · Nigerian artisan-booking marketplace. If you did not request this email, you can safely ignore it.
        </p>
      </div>
    </div>
  `;
}

export async function sendTransactionalEmail({ to, subject, title, html }) {
  const renderedHtml = wrapHtml(title, html);

  // 1. Primary: Gmail / custom SMTP (sends to ANY email address with zero custom domain required)
  const transporter = getSmtpTransporter();
  if (transporter) {
    try {
      const fromHeader = process.env.SMTP_FROM || `Fixure <${process.env.SMTP_USER}>`;
      const info = await transporter.sendMail({
        from: fromHeader,
        to: Array.isArray(to) ? to.join(", ") : to,
        subject,
        html: renderedHtml,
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
  return sendTransactionalEmail({
    to,
    subject: "Verify your Fixure email address",
    title: `Welcome to Fixure, ${firstName || "there"}`,
    html: `
      <p>Please confirm your email address to activate your Fixure account.</p>
      <p style="margin:22px 0;">
        <a href="${verifyUrl}" style="display:inline-block;background:#1D9A8A;color:#FFFFFF;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px;border:2px solid #172B3A;">
          Verify email address
        </a>
      </p>
      <p style="font-size:13px;color:#64748B;">Or paste this link in your browser:<br/><a href="${verifyUrl}" style="color:#1D9A8A;">${verifyUrl}</a></p>
      <p style="font-size:13px;color:#64748B;">This link expires in 24 hours.</p>
    `,
  });
}

export async function sendPasswordResetEmail({ to, firstName, token, req }) {
  const resetUrl = `${getAppOrigin(req)}/reset-password?token=${encodeURIComponent(token)}`;
  return sendTransactionalEmail({
    to,
    subject: "Reset your Fixure password",
    title: "Reset your password",
    html: `
      <p>Hi ${firstName || "there"}, we received a request to reset your Fixure password.</p>
      <p style="margin:22px 0;">
        <a href="${resetUrl}" style="display:inline-block;background:#172B3A;color:#F8F7F2;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px;">
          Choose a new password
        </a>
      </p>
      <p style="font-size:13px;color:#64748B;">This link is single-use and expires in 60 minutes.</p>
    `,
  });
}

export async function sendPasswordChangedEmail({ to, firstName }) {
  return sendTransactionalEmail({
    to,
    subject: "Your Fixure password was changed",
    title: "Password updated",
    html: `<p>Hi ${firstName || "there"}, your Fixure account password was just updated and all previous sessions were signed out. If this wasn't you, reset your password immediately.</p>`,
  });
}

export async function sendBookingNotificationEmail({ to, subject, title, message, bookingId, req }) {
  const appUrl = getAppOrigin(req);
  return sendTransactionalEmail({
    to,
    subject,
    title,
    html: `
      <p>${message}</p>
      ${bookingId ? `<p style="font-size:13px;color:#64748B;">Booking reference: <strong>${bookingId}</strong></p>` : ""}
      <p style="margin:22px 0;">
        <a href="${appUrl}/login" style="display:inline-block;background:#1D9A8A;color:#FFFFFF;text-decoration:none;font-weight:700;padding:10px 20px;border-radius:999px;border:2px solid #172B3A;">
          Open Fixure
        </a>
      </p>
    `,
  });
}

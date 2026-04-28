import nodemailer from "nodemailer";

function getTransporter() {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return null;
}

export function getSupportEmailAddress() {
  return process.env.SUPPORT_EMAIL || "fame4helpsupport@gmail.com";
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const baseUrl = process.env.APP_URL || "http://localhost:5001";
  const link = `${baseUrl}/reset-password?token=${token}`;

  const transporter = getTransporter();
  if (!transporter) {
    console.log(`\n[DEV] Password reset link for ${email}:\n${link}\n`);
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || "Fame4Help <noreply@fame4help.pl>",
    to: email,
    subject: "Resetowanie hasła — Fame4Help",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;">
        <h2 style="color:#111;margin-bottom:8px;">Resetowanie hasła</h2>
        <p style="color:#555;margin-bottom:24px;">Otrzymaliśmy prośbę o reset hasła do Twojego konta Fame4Help. Kliknij przycisk poniżej, aby ustawić nowe hasło.</p>
        <a href="${link}" style="display:inline-block;background:#8ACE00;color:#fff;font-weight:700;padding:14px 28px;border-radius:12px;text-decoration:none;margin-bottom:24px;">Resetuj hasło</a>
        <p style="color:#999;font-size:13px;">Link jest ważny przez 1 godzinę. Jeśli to nie Ty wysłałeś tę prośbę, zignoruj tę wiadomość.</p>
      </div>
    `,
  });
}

export async function sendVerificationEmail(email: string, token: string) {
  const baseUrl = process.env.APP_URL || "http://localhost:5001";
  const link = `${baseUrl}/verify-email?token=${token}`;

  const transporter = getTransporter();
  if (!transporter) {
    console.log(`\n[DEV] Email verification link for ${email}:\n${link}\n`);
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || "Fame4Help <noreply@fame4help.pl>",
    to: email,
    subject: "Potwierdź adres email — Fame4Help",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;">
        <h2 style="color:#111;margin-bottom:8px;">Witaj w Fame4Help!</h2>
        <p style="color:#555;margin-bottom:24px;">Kliknij poniższy przycisk, aby potwierdzić swój adres email i aktywować konto.</p>
        <a href="${link}" style="display:inline-block;background:#8ACE00;color:#fff;font-weight:700;padding:14px 28px;border-radius:12px;text-decoration:none;margin-bottom:24px;">Potwierdź email</a>
        <p style="color:#999;font-size:13px;">Link jest ważny przez 24 godziny.</p>
      </div>
    `,
  });
}

type SupportReportPayload = {
  senderName?: string;
  senderEmail?: string;
  reportType: "user" | "help" | "general";
  reportedUserId?: string;
  reportedUserName?: string;
  reason?: string;
  message: string;
};

export async function sendSupportReportEmail(payload: SupportReportPayload) {
  const supportEmail = getSupportEmailAddress();
  const subjectMap: Record<SupportReportPayload["reportType"], string> = {
    user: `[Zgłoszenie użytkownika] ${payload.reportedUserName || ""}`.trim(),
    help: "[Pomoc] Fame4Help",
    general: "[Zgłoszenie] Fame4Help",
  };
  const subject = subjectMap[payload.reportType] || subjectMap.general;

  const lines: string[] = [];
  if (payload.senderName) lines.push(`Nadawca: ${payload.senderName}`);
  if (payload.senderEmail) lines.push(`Email: ${payload.senderEmail}`);
  if (payload.reportedUserName) lines.push(`Zgłoszony użytkownik: ${payload.reportedUserName}`);
  if (payload.reportedUserId) lines.push(`ID zgłoszonego: ${payload.reportedUserId}`);
  if (payload.reason) lines.push(`Powód: ${payload.reason}`);
  lines.push("");
  lines.push("Wiadomość:");
  lines.push(payload.message.trim());
  const text = lines.join("\n");

  const transporter = getTransporter();
  if (!transporter) {
    console.log(`\n[DEV] Support report to ${supportEmail}`);
    console.log(`[DEV] Subject: ${subject}`);
    console.log(`[DEV] Body:\n${text}\n`);
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || "Fame4Help <noreply@fame4help.pl>",
    to: supportEmail,
    replyTo: payload.senderEmail || undefined,
    subject,
    text,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px 16px;line-height:1.55;">
        <h2 style="margin:0 0 12px;color:#111;">${subject}</h2>
        <pre style="white-space:pre-wrap;font-family:inherit;background:#f7f7f7;padding:16px;border-radius:10px;color:#333;">${text}</pre>
      </div>
    `,
  });
}

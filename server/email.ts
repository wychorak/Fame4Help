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

const nodemailer = require('nodemailer');

const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

const sendEmail = async ({ to, subject, html }) => {
  // In development without SMTP credentials, just log the email
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('--- EMAIL (SMTP not configured) ---');
    console.log('To:', to, '\nSubject:', subject, '\n', html);
    return;
  }
  await createTransporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });
};

const wrap = (title, body, link, button) => `
  <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;background:#0a0a0a;color:#fff">
    <h2 style="color:#a78bfa;letter-spacing:3px">EVORA</h2>
    <h3>${title}</h3>
    <p style="color:#ccc">${body}</p>
    <a href="${link}" style="display:inline-block;padding:12px 24px;background:#a78bfa;color:#000;text-decoration:none;font-weight:bold">${button}</a>
    <p style="color:#888;font-size:12px;margin-top:24px">If the button doesn't work, copy this link:<br>${link}</p>
  </div>`;

exports.sendVerificationEmail = (user, token) => {
  const link = `${process.env.CLIENT_URL}/verify-email/${token}`;
  return sendEmail({
    to: user.email,
    subject: 'Verify your Evora account',
    html: wrap('Verify your email', 'Click the button below to verify your email address. This link expires in 24 hours.', link, 'VERIFY EMAIL'),
  });
};

exports.sendPasswordResetEmail = (user, token) => {
  const link = `${process.env.CLIENT_URL}/reset-password/${token}`;
  return sendEmail({
    to: user.email,
    subject: 'Reset your Evora password',
    html: wrap('Reset your password', 'Click the button below to choose a new password. This link expires in 15 minutes.', link, 'RESET PASSWORD'),
  });
};

exports.sendEmail = sendEmail;

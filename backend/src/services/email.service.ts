import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../utils/logger';

function getTransporter() {
  if (!env.smtpHost || !env.smtpUser) return null;
  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: { user: env.smtpUser, pass: env.smtpPass },
  });
}

export async function sendMail(to: string, subject: string, html: string) {
  const transporter = getTransporter();
  if (!transporter) {
    logger.info(`[EMAIL-DEV] To: ${to} | Subject: ${subject}`);
    return { devLogged: true };
  }
  await transporter.sendMail({
    from: `"Dysonway CV Studio" <${env.emailFrom}>`,
    to,
    subject,
    html,
  });
  return { sent: true };
}

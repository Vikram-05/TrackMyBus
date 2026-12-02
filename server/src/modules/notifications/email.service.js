import { logger } from '../../config/logger.js';

// Placeholder — wire to your provider (SendGrid, Resend, SES)
export async function sendEmail({ to, subject, html }) {
  logger.info({ to, subject }, 'Email queued (noop)');
  return { ok: true, html };
}
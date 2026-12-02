import crypto from 'crypto';
import { config } from '../config/env.js';

export function signQrToken(studentId) {
  const nonce = crypto.randomBytes(6).toString('hex');
  const payload = `${studentId}.${nonce}`;
  const sig = crypto
    .createHmac('sha256', config.qrSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyQrToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [studentId, nonce, sig] = parts;
  const expected = crypto
    .createHmac('sha256', config.qrSecret)
    .update(`${studentId}.${nonce}`)
    .digest('base64url');
  if (sig !== expected) return null;
  return studentId;
}
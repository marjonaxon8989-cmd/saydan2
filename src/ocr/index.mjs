// OCR provayder adapteri: boshqa provayderga (masalan bulutli OCR) almashtirish uchun bitta joy.
import { cfg } from '../config.mjs';
import * as tesseract from './tesseract.mjs';

const providers = { tesseract };
export function provider() {
  return providers[cfg().ocrProvider] || null;
}
export async function ocrStatus() {
  const p = provider();
  if (!p) return { available: false, provider: cfg().ocrProvider, detail: 'noma\'lum OCR provayder' };
  return p.status();
}
// Navbat: bir vaqtda ko'pi bilan OCR_CONCURRENCY ta OCR ishlaydi (server qotib qolmasligi uchun), qolganlari navbatda kutadi.
const MAX = Math.max(1, parseInt(process.env.OCR_CONCURRENCY || '2', 10) || 2);
let running = 0;
const waiting = [];
export const ocrQueue = () => ({ running, waiting: waiting.length, max: MAX });
async function acquire() { if (running < MAX) { running++; return; } await new Promise((r) => waiting.push(r)); }
function release() { const n = waiting.shift(); if (n) n(); else running--; }

export async function recognize(filePath, opts) {
  const p = provider();
  if (!p) return { ok: false, error: 'provider_unavailable' };
  await acquire();
  try { return await p.recognize(filePath, opts); } finally { release(); }
}

const crypto = require('crypto');

/**
 * Verifies an HMAC-SHA256 webhook signature (e.g. Stripe/Razorpay) in constant time
 * to prevent forged payment webhooks and timing attacks.
 */
const verifyWebhookSignature = ({ rawBody, signatureHeader, secret }) => {
  if (!rawBody || !signatureHeader || !secret) return false;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');

  const provided = String(signatureHeader).replace(/^sha256=/, '').trim();
  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');

  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
};

/**
 * Validates outbound server URLs against an explicit host allowlist to prevent SSRF.
 */
const isSafeExternalUrl = (urlStr, allowedHosts = []) => {
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== 'https:') return false;
    return allowedHosts.includes(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
};

module.exports = { verifyWebhookSignature, isSafeExternalUrl };

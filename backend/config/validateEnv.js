const crypto = require('crypto');

const WEAK_SECRETS = new Set([
  'airvault_dev_secret',
  'airvault_dev_jwt_secret_change_in_production',
  'replace_with_strong_random_secret',
  'secret',
  'changeme',
  '123456',
]);

let ephemeralDevSecret = null;

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    if (!secret || secret.length < 32 || WEAK_SECRETS.has(secret)) {
      throw new Error(
        '[Security] JWT_SECRET in production must be set and at least 32 random characters.'
      );
    }
    return secret;
  }

  if (secret && secret.length >= 16) return secret;

  if (!ephemeralDevSecret) {
    ephemeralDevSecret = crypto.randomBytes(32).toString('hex');
    console.warn(
      '[Security] JWT_SECRET missing or short in dev; generated ephemeral session secret.'
    );
  }
  return ephemeralDevSecret;
};

const validateEnv = () => {
  const warnings = [];
  const isProd = process.env.NODE_ENV === 'production';

  if (!process.env.MONGO_URI) {
    warnings.push('MONGO_URI is not set; defaulting to mongodb://127.0.0.1:27017/airvault');
  }
  if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32 ||
    WEAK_SECRETS.has(process.env.JWT_SECRET)
  ) {
    const msg =
      'JWT_SECRET is missing, shorter than 32 characters, or using a weak/placeholder value.';
    if (isProd) throw new Error(`[Security] ${msg}`);
    warnings.push(msg);
  }
  if (isProd && !process.env.CLIENT_URL) {
    throw new Error('[Security] CLIENT_URL must be configured in production for CORS/CSRF.');
  }

  if (warnings.length > 0 && process.env.NODE_ENV !== 'test') {
    for (const w of warnings) {
      console.warn(`[Env Check] ${w}`);
    }
  }
  return { ok: true, warnings };
};

module.exports = { getJwtSecret, validateEnv };

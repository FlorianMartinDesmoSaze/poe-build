export const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';

export function getEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function parseCookies(cookieHeader = '') {
  return cookieHeader.split(';').reduce((cookies, rawPair) => {
    const [rawName, ...rawValue] = rawPair.split('=');
    if (!rawName) return cookies;
    const name = rawName.trim();
    const value = rawValue.join('=').trim();
    cookies[name] = decodeURIComponent(value);
    return cookies;
  }, {});
}

export function getCookieToken(req, name = 'admin_token') {
  return parseCookies(req.headers?.cookie || '')[name] || null;
}

export function formatCookie(name, value, options = {}) {
  const {
    maxAge,
    path = '/',
    httpOnly = true,
    sameSite = 'Strict',
    secure = isProduction,
  } = options;

  const parts = [`${name}=${value}`];
  if (typeof maxAge === 'number') parts.push(`Max-Age=${maxAge}`);
  if (path) parts.push(`Path=${path}`);
  if (httpOnly) parts.push('HttpOnly');
  if (sameSite) parts.push(`SameSite=${sameSite}`);
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function getClientIp(req) {
  return (
    req.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    req.connection?.remoteAddress ||
    'unknown'
  );
}

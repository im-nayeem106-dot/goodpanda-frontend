export const API_URL = '';
const TOKEN_KEY = 'gp_standalone_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const assetUrl = (path) => {
  if (!path) return '';
  return path;
};

export const errorCode = (err) => err?.response?.data?.error?.code || err?.code;

export function errorMessage(err) {
  const e = err?.response?.data?.error;
  if (e?.message) return e.message;
  return err?.message || 'Something went wrong';
}

export function apiError(message, code = 'BAD_REQUEST', status = 400) {
  const err = new Error(message);
  err.code = code;
  err.response = { status, data: { error: { message, code } } };
  return err;
}

export function toFormData(fields) {
  return fields || {};
}

export function makeToken(user) {
  const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: user._id,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 365,
    })
  );
  return `${header}.${payload}.demo`;
}

export function parseToken(token) {
  try {
    const seg = token?.split('.')[1];
    if (!seg) return null;
    return JSON.parse(atob(seg));
  } catch {
    return null;
  }
}

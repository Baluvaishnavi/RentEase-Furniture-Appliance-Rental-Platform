import os from 'node:os';
import path from 'node:path';

export const UPLOAD_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'rentease-uploads')
  : path.resolve(process.cwd(), 'data', 'uploads');

export function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    city: user.city,
    role: user.role,
    status: user.status === 'Suspended' ? 'Suspended' : 'Active',
    createdAt: user.createdAt,
  };
}

export function addMonthsIso(startIso, months) {
  const date = new Date(startIso);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().slice(0, 10);
}

export function sanitizeImageUrl(raw) {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().slice(0, 500);
  if (!trimmed) return undefined;

  if (
    (trimmed.startsWith('/uploads/') || trimmed.startsWith('/src/assets/images/')) &&
    !trimmed.includes('..')
  ) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function validatePostalCode(area, rawCode) {
  const code = typeof rawCode === 'string' ? rawCode.trim() : '';
  if (!code) {
    return { valid: false, message: `Enter ${area.postalHint || 'a valid postal code'}.` };
  }

  try {
    const pattern = new RegExp(area.postalRegex || '^\\d{6}$');
    if (!pattern.test(code)) {
      return {
        valid: false,
        message: `Invalid format. Expected: ${area.postalHint || '6-digit pincode'}.`,
      };
    }
  } catch {
    if (code.length < 3) {
      return { valid: false, message: 'Enter a valid postal code.' };
    }
  }

  const normalized = code.toUpperCase();
  const prefixes = Array.isArray(area.pincodePrefixes) ? area.pincodePrefixes : [];
  const matchesPrefix =
    prefixes.length === 0 ||
    prefixes.some((prefix) => normalized.startsWith(String(prefix).toUpperCase()));

  if (!matchesPrefix) {
    return {
      valid: false,
      message: `Postal code ${code} is outside ${area.city} hub zones (${prefixes.join(', ')}...).`,
    };
  }

  return {
    valid: true,
    code,
    message: `Serviceable from ${area.hubName} (${area.slaDays}-day ${area.isCrossBorder ? 'cross-border ' : ''}delivery)`,
  };
}

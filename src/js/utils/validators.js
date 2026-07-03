/**
 * Form Validators — Leves para Servir PWA
 */

export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

export function validatePassword(password) {
  if (!password) return { valid: false, message: 'Digite sua senha.' };
  if (password.length < 6) return { valid: false, message: 'A senha deve ter no mínimo 6 caracteres.' };
  return { valid: true };
}

export function validateName(name) {
  if (!name) return false;
  return name.trim().length >= 2;
}

export function validateMeasurement(value, type) {
  const num = parseFloat(value);
  if (isNaN(num)) return false;

  const ranges = {
    weight: { min: 30, max: 250 },
    height: { min: 100, max: 250 },
    waist:  { min: 40, max: 150 },
    hips:   { min: 50, max: 180 },
    arm:    { min: 15, max: 80 },
    belly:  { min: 50, max: 180 },
    thigh:  { min: 30, max: 120 },
  };

  const range = ranges[type];
  if (!range) return true;

  return num >= range.min && num <= range.max;
}

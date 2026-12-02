export function normalizePhoneNumber(
  raw: string,
  countryPrefix = '+94',
): { formatted: string; valid: boolean } {
  const cleaned = String(raw ?? '').replace(/[^\d+]/g, '');
  if (!cleaned) {
    return { formatted: String(raw ?? '').trim(), valid: false };
  }

  const numericPrefix = countryPrefix.replace(/\D/g, '') || '94';
  let digits = cleaned.startsWith('+') ? cleaned.slice(1) : cleaned;

  if (digits.startsWith('0') && digits.length === 10) {
    digits = `${numericPrefix}${digits.slice(1)}`;
  } else if (digits.length === 9 && digits.startsWith('7')) {
    digits = `${numericPrefix}${digits}`;
  }

  const valid = digits.length >= 10 && digits.length <= 15;
  return { formatted: `+${digits}`, valid };
}

export function resolveTemplateVariables(
  body: string,
  student: {
    name: string;
    studentCode: string;
    batch: string;
    district?: string;
  },
): string {
  return body
    .replace(/\{\{name\}\}/gi, student.name)
    .replace(/\{\{studentId\}\}/gi, student.studentCode)
    .replace(/\{\{batch\}\}/gi, student.batch)
    .replace(/\{\{district\}\}/gi, student.district ?? '');
}

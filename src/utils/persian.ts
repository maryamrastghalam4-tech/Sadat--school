const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function toEnglishDigits(value: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return value
    .replace(/[۰-۹]/g, (d) => String(persian.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabic.indexOf(d)));
}

export function isValidIranMobile(phone: string): boolean {
  const english = toEnglishDigits(phone).replace(/\s+/g, '');
  return /^09\d{9}$/.test(english);
}

export function formatJalaliToday(): string {
  try {
    const formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    return toPersianDigits(formatter.format(new Date()));
  } catch {
    return toPersianDigits(new Date().toLocaleDateString('fa-IR'));
  }
}

export function formatJalaliShort(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return toPersianDigits(isoDate);
    const formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    return toPersianDigits(formatter.format(date));
  } catch {
    return toPersianDigits(isoDate);
  }
}

export function formatScore(score: number): string {
  return toPersianDigits(score.toFixed(2).replace(/\.00$/, ''));
}

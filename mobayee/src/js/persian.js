/* ============================================================
   ابزارهای زبان فارسی: ارقام، عدد به حروف، تاریخ شمسی، نرمال‌سازی
   ============================================================ */
(function () {
  'use strict';

  const FA = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  const AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  function toFa(str) {
    if (str == null) return '';
    return String(str)
      .replace(/[0-9]/g, (d) => FA[+d])
      .replace(/[٠-٩]/g, (d) => FA[AR.indexOf(d)]);
  }
  function toEn(str) {
    if (str == null) return '';
    return String(str)
      .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)));
  }

  /* ---------- عدد به حروف فارسی ---------- */
  const ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
  const TEENS = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
  const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
  const HUNDS = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
  const SCALES = ['', 'هزار', 'میلیون', 'میلیارد', 'بیلیون', 'بیلیارد'];

  function threeDigit(n) {
    let parts = [];
    const h = Math.floor(n / 100), r = n % 100;
    if (h) parts.push(HUNDS[h]);
    if (r) {
      if (r < 10) parts.push(ONES[r]);
      else if (r < 20) parts.push(TEENS[r - 10]);
      else {
        const t = Math.floor(r / 10), o = r % 10;
        parts.push(TENS[t] + (o ? ' و ' + ONES[o] : ''));
      }
    }
    return parts.join(' و ');
  }

  function numberToWords(num) {
    num = toEn(String(num)).replace(/[^\d-]/g, '');
    if (!num) return '';
    let n = parseInt(num, 10);
    if (isNaN(n)) return '';
    if (n === 0) return 'صفر';
    let neg = n < 0;
    n = Math.abs(n);
    const groups = [];
    while (n > 0) { groups.push(n % 1000); n = Math.floor(n / 1000); }
    const out = [];
    for (let i = groups.length - 1; i >= 0; i--) {
      const g = groups[i];
      if (!g) continue;
      out.push(threeDigit(g) + (SCALES[i] ? ' ' + SCALES[i] : ''));
    }
    return (neg ? 'منفی ' : '') + out.join(' و ');
  }

  /* ---------- تاریخ شمسی ---------- */
  function todayJalali(opts) {
    try {
      const f = new Intl.DateTimeFormat('fa-IR-u-ca-persian', Object.assign(
        { year: 'numeric', month: '2-digit', day: '2-digit' }, opts || {}
      ));
      return f.format(new Date()).replace(/\u200f/g, '');
    } catch (e) {
      return new Date().toLocaleDateString('fa-IR');
    }
  }
  function todayJalaliLong() {
    try {
      return new Intl.DateTimeFormat('fa-IR-u-ca-persian',
        { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date());
    } catch (e) { return todayJalali(); }
  }

  /* ---------- نرمال‌سازی حروف ---------- */
  function normalizeText(t) {
    return String(t == null ? '' : t)
      .replace(/\u064A/g, 'ی')
      .replace(/\u0643/g, 'ک')
      .replace(/\u200F|\u200E/g, '')
      .replace(/\u00A0/g, ' ');
  }
  function faDigitsInText(t) { return toFa(t); }

  window.FA = { toFa, toEn, numberToWords, todayJalali, todayJalaliLong, normalizeText, faDigitsInText };
})();

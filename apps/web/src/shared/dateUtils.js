const VIETNAM_TZ = 'Asia/Ho_Chi_Minh';

export function formatVietnamDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    timeZone: VIETNAM_TZ,
  });
}

export function formatVietnamShortDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    timeZone: VIETNAM_TZ,
  });
}

export function formatDate(value) {
  return value ? new Date(value).toLocaleDateString('en-GB', { timeZone: VIETNAM_TZ }) : '—';
}

export function vietnamDay(value = new Date()) {
  return value.toLocaleDateString('sv-SE', { timeZone: VIETNAM_TZ });
}

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
export const kcal = amount => whole.format(amount);

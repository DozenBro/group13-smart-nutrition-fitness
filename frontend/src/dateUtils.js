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

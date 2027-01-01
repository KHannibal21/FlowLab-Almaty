const LOCALES: Record<string, string> = { kk: 'kk-KZ', ru: 'ru-RU', en: 'en-GB' };

export function formatRelative(dateIso: string, locale: 'kk' | 'ru' | 'en' = 'ru'): string {
  const date = new Date(dateIso);
  if (Number.isNaN(date.getTime())) return '';

  const now = Date.now();
  const diffMs = now - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  const diffH = Math.floor(diffMs / 3_600_000);
  const diffD = Math.floor(diffMs / 86_400_000);

  if (diffMin < 1) return locale === 'ru' ? 'только что' : locale === 'kk' ? 'жаңа ғана' : 'just now';
  if (diffMin < 60) return `${diffMin} ${locale === 'ru' ? 'мин назад' : locale === 'kk' ? 'мин бұрын' : 'min ago'}`;
  if (diffH < 24) return `${diffH} ${locale === 'ru' ? 'ч назад' : locale === 'kk' ? 'сағ бұрын' : 'h ago'}`;
  if (diffD < 7) return `${diffD} ${locale === 'ru' ? 'дн назад' : locale === 'kk' ? 'күн бұрын' : 'd ago'}`;

  return date.toLocaleDateString(LOCALES[locale], { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(dateIso: string, locale: 'kk' | 'ru' | 'en' = 'ru'): string {
  const date = new Date(dateIso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(LOCALES[locale], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getHour(dateIso: string): number {
  const date = new Date(dateIso);
  return Number.isNaN(date.getTime()) ? 0 : date.getHours();
}

export function getDayOfWeek(dateIso: string): number {
  const date = new Date(dateIso);
  return Number.isNaN(date.getTime()) ? 0 : date.getDay();
}

export function getDateKey(dateIso: string): string {
  const date = new Date(dateIso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}
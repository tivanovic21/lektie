/** "2026-12-08" -> "8. 12." */
export const day = (iso: string) => {
  const [, m, d] = iso.split('-');
  return `${+d}. ${+m}.`;
};

/** Local date `n` days from today. */
export const inDays = (n: number) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
};

/** Date -> "2026-12-08", in the phone's time zone (toISOString would shift the day). */
export const isoDay = (d: Date) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

export const daysUntil = (iso: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${iso}T00:00:00`).getTime() - today.getTime()) / 86_400_000);
};

/** 1 poglavlje, 2 poglavlja, 5 poglavlja, 21 poglavlje */
export const poglavlja = (n: number) =>
  `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'poglavlje' : 'poglavlja'}`;

/** 1 dan, 2 dana, 5 dana, 21 dan */
export const dana = (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'dan' : 'dana'}`;

/** "2026-12-08" -> "8. 12." */
export const day = (iso: string) => {
  const [, m, d] = iso.split('-');
  return `${+d}. ${+m}.`;
};

export const daysUntil = (iso: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${iso}T00:00:00`).getTime() - today.getTime()) / 86_400_000);
};

/** 1 dan, 2 dana, 5 dana, 21 dan */
export const dana = (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'dan' : 'dana'}`;

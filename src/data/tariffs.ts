// Values supplied by docs/backlog/todo/start.html; not live tariff prices.
export const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] as const;

export const tariffs = {
  cheap: { name: 'Valle', code: 'P3', displayPrice: '0,131', price: '0,131008' },
  mid: { name: 'Llano', code: 'P2', displayPrice: '0,163', price: '0,162680' },
  high: { name: 'Punta', code: 'P1', displayPrice: '0,205', price: '0,205141' },
} as const;

export type Period = keyof typeof tariffs;

export function getPeriod(day: number, hour: number): Period {
  if (day >= 5 || hour < 8) return 'cheap';
  if ((hour >= 10 && hour < 14) || (hour >= 18 && hour < 22)) return 'high';
  return 'mid';
}

export function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

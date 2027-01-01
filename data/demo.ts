/** 60+ демо-сообщений по Алматы с разными паттернами. */

import { CategoryId, Report } from '@/types';

interface Hotspot {
  categoryId: CategoryId;
  latitude: number;
  longitude: number;
  count: number;
  daysSpan: number;
  authors: number;
  description: string;
}

const HOTSPOTS: Hotspot[] = [
  {
    categoryId: 'hard_turn',
    latitude: 43.2389,
    longitude: 76.8897,
    count: 14,
    daysSpan: 12,
    authors: 6,
    description: 'Сложный поворот на перекрёстке. Приходится долго ждать разрыв в потоке.',
  },
  {
    categoryId: 'regular_jam',
    latitude: 43.2418,
    longitude: 76.9021,
    count: 16,
    daysSpan: 10,
    authors: 8,
    description: 'Регулярный затор в часы пик. Стоим по 20-30 минут.',
  },
  {
    categoryId: 'wrong_parking',
    latitude: 43.2352,
    longitude: 76.9135,
    count: 10,
    daysSpan: 20,
    authors: 5,
    description: 'Машины паркуются на тротуаре, пешеходам не пройти.',
  },
  {
    categoryId: 'public_stop',
    latitude: 43.228,
    longitude: 76.926,
    count: 8,
    daysSpan: 16,
    authors: 4,
    description: 'Остановка без навеса. В дождь негде спрятаться.',
  },
  {
    categoryId: 'road_works',
    latitude: 43.249,
    longitude: 76.895,
    count: 6,
    daysSpan: 9,
    authors: 3,
    description: 'Дорожные работы сужают дорогу до одной полосы.',
  },
  {
    categoryId: 'accident',
    latitude: 43.2545,
    longitude: 76.9305,
    count: 2,
    daysSpan: 2,
    authors: 2,
    description: 'ДТП, одна полоса перекрыта.',
  },
  {
    categoryId: 'blocked_lane',
    latitude: 43.245,
    longitude: 76.91,
    count: 9,
    daysSpan: 14,
    authors: 5,
    description: 'Грузовик разгружается прямо на полосе.',
  },
];

function randomPoint(lat: number, lon: number, radiusM: number) {
  const angle = Math.random() * Math.PI * 2;
  const d = Math.random() * radiusM;
  return {
    latitude: lat + (d * Math.cos(angle)) / 111000,
    longitude: lon + (d * Math.sin(angle)) / (111000 * Math.cos((lat * Math.PI) / 180)),
  };
}

function demoDate(maxDays: number, categoryId: CategoryId): Date {
  const now = new Date();
  const daysAgo = Math.floor(Math.random() * Math.max(1, maxDays));
  const peakHours = ['regular_jam', 'hard_turn', 'blocked_lane'].includes(categoryId)
    ? [8, 9, 17, 18, 19]
    : [10, 12, 14, 16, 20];
  const hour = peakHours[Math.floor(Math.random() * peakHours.length)];
  const minute = Math.floor(Math.random() * 60);

  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour, minute);
  if (d.getTime() > Date.now()) d.setDate(d.getDate() - 1);
  return d;
}

export function buildDemoReports(): Omit<Report, 'id'>[] {
  const out: Omit<Report, 'id'>[] = [];

  HOTSPOTS.forEach((h, hi) => {
    for (let i = 0; i < h.count; i++) {
      const p = randomPoint(h.latitude, h.longitude, 90);
      out.push({
        categoryId: h.categoryId,
        description: `${h.description} (демо #${i + 1})`,
        latitude: p.latitude,
        longitude: p.longitude,
        imageUri: null,
        createdAt: demoDate(h.daysSpan, h.categoryId).toISOString(),
        status: 'new',
        isDemo: true,
        authorId: `demo_${hi}_${i % h.authors}`,
      });
    }
  });

  // 8 одиночных событий
  const singles: { cat: CategoryId; lat: number; lon: number; desc: string }[] = [
    { cat: 'accident', lat: 43.26, lon: 76.95, desc: 'Лёгкое ДТП, затруднён проезд' },
    { cat: 'road_works', lat: 43.23, lon: 76.85, desc: 'Ремонт тротуара' },
    { cat: 'wrong_parking', lat: 43.22, lon: 76.92, desc: 'Машина на газоне' },
    { cat: 'other', lat: 43.24, lon: 76.88, desc: 'Разбитый светофор' },
    { cat: 'blocked_lane', lat: 43.25, lon: 76.94, desc: 'Яма на дороге' },
    { cat: 'regular_jam', lat: 43.21, lon: 76.9, desc: 'Небольшой затор утром' },
    { cat: 'public_stop', lat: 43.235, lon: 76.87, desc: 'Не работает табло' },
    { cat: 'hard_turn', lat: 43.242, lon: 76.915, desc: 'Неудобный съезд' },
  ];

  singles.forEach((s, i) => {
    out.push({
      categoryId: s.cat,
      description: s.desc,
      latitude: s.lat + (Math.random() - 0.5) * 0.002,
      longitude: s.lon + (Math.random() - 0.5) * 0.002,
      imageUri: null,
      createdAt: demoDate(7, s.cat).toISOString(),
      status: 'new',
      isDemo: true,
      authorId: `demo_single_${i}`,
    });
  });

  return out;
}
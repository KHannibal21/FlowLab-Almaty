/**
 * FlowLab Almaty — категории транспортных проблем.
 * Иконки — SF Symbol имена (для icon-symbol.tsx).
 */

import { Category } from '@/types';

export const CATEGORIES: Category[] = [
  {
    id: 'regular_jam',
    nameKey: 'categories.regular_jam',
    icon: 'car.fill',
    color: '#D97736',
    weight: 1.0,
    emoji: '🚗',
  },
  {
    id: 'wrong_parking',
    nameKey: 'categories.wrong_parking',
    icon: 'p.square.fill',
    color: '#7C3AED',
    weight: 0.75,
    emoji: '🅿️',
  },
  {
    id: 'blocked_lane',
    nameKey: 'categories.blocked_lane',
    icon: 'nosign',
    color: '#DC2626',
    weight: 0.9,
    emoji: '🚧',
  },
  {
    id: 'public_stop',
    nameKey: 'categories.public_stop',
    icon: 'bus.fill',
    color: '#0EA5E9',
    weight: 0.8,
    emoji: '🚌',
  },
  {
    id: 'hard_turn',
    nameKey: 'categories.hard_turn',
    icon: 'arrow.up.right.circle.fill',
    color: '#168C83',
    weight: 0.85,
    emoji: '↪️',
  },
  {
    id: 'road_works',
    nameKey: 'categories.road_works',
    icon: 'wrench.and.screwdriver.fill',
    color: '#CA8A04',
    weight: 0.8,
    emoji: '👷',
  },
  {
    id: 'accident',
    nameKey: 'categories.accident',
    icon: 'exclamationmark.triangle.fill',
    color: '#EF4444',
    weight: 0.95,
    emoji: '⚠️',
  },
  {
    id: 'other',
    nameKey: 'categories.other',
    icon: 'questionmark.circle.fill',
    color: '#64748B',
    weight: 0.5,
    emoji: '❓',
  },
];

export const CATEGORIES_MAP = new Map<string, Category>(
  CATEGORIES.map((c) => [c.id, c]),
);

export function getCategory(id: string): Category | undefined {
  return CATEGORIES_MAP.get(id);
}
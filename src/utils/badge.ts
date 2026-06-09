import { BadgeLevel } from '../types';
import type { BadgeInfo } from '../types';

export const BADGE_THRESHOLDS: { level: BadgeLevel; minKm: number; label: string; icon: string }[] = [
  { level: BadgeLevel.Diamond, minKm: 80, label: '钻石跑者', icon: '💎' },
  { level: BadgeLevel.Gold, minKm: 50, label: '金牌跑者', icon: '🥇' },
  { level: BadgeLevel.Silver, minKm: 30, label: '银牌跑者', icon: '🥈' },
  { level: BadgeLevel.Bronze, minKm: 10, label: '铜牌跑者', icon: '🥉' }
];

export const NONE_BADGE: BadgeInfo = {
  level: BadgeLevel.None,
  weeklyDistance: 0,
  label: '未评级',
  icon: ''
};

export function computeBadge(weeklyDistance: number): BadgeInfo {
  for (const t of BADGE_THRESHOLDS) {
    if (weeklyDistance >= t.minKm) {
      return {
        level: t.level,
        weeklyDistance,
        label: t.label,
        icon: t.icon
      };
    }
  }
  return {
    ...NONE_BADGE,
    weeklyDistance
  };
}

export function getBadgeLevel(weeklyDistance: number): BadgeLevel {
  return computeBadge(weeklyDistance).level;
}

export function isBadgeUpgrade(oldLevel: BadgeLevel, newLevel: BadgeLevel): boolean {
  const order = [BadgeLevel.None, BadgeLevel.Bronze, BadgeLevel.Silver, BadgeLevel.Gold, BadgeLevel.Diamond];
  return order.indexOf(newLevel) > order.indexOf(oldLevel);
}

export function getBadgeChangeText(oldLevel: BadgeLevel, newLevel: BadgeLevel): string | null {
  if (!isBadgeUpgrade(oldLevel, newLevel)) return null;
  const badge = BADGE_THRESHOLDS.find(t => t.level === newLevel);
  if (!badge) return null;
  return `勋章升级 → ${badge.icon} ${badge.label}`;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  totalDistance: number;
  totalRuns: number;
  level: number;
}

export interface RunningData {
  distance: number;
  duration: number;
  pace: string;
  avgPace: number;
  avgHeartRate: number;
  maxHeartRate: number;
  calories: number;
  elevation: number;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: number;
  isOptimistic?: boolean;
  pendingRetry?: boolean;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  images: string[];
  runningData: RunningData;
  likes: number;
  likedByMe: boolean;
  flowers: number;
  floweredByMe: boolean;
  comments: Comment[];
  commentsCount: number;
  createdAt: number;
  isOptimistic?: boolean;
  pendingRetry?: boolean;
}

export interface FilterOptions {
  minDistance: number | null;
  maxDistance: number | null;
  minPace: number | null;
  maxPace: number | null;
  dateFrom: number | null;
  dateTo: number | null;
}

export type SortType = 'time' | 'distance' | 'pace';

export interface ThemeState {
  isDark: boolean;
}

export enum BadgeLevel {
  None = 'none',
  Bronze = 'bronze',
  Silver = 'silver',
  Gold = 'gold',
  Diamond = 'diamond'
}

export interface BadgeInfo {
  level: BadgeLevel;
  weeklyDistance: number;
  label: string;
  icon: string;
}

export interface RankingUser {
  userId: string;
  userName: string;
  userAvatar: string;
  totalDistance: number;
  runs: number;
  badge: BadgeInfo;
}

export interface PendingAction {
  id: string;
  type: 'like' | 'comment' | 'flower' | 'post';
  data: unknown;
  retryCount: number;
  lastAttempt: number;
}

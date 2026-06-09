import { writable, derived, get } from 'svelte/store';
import type { Post, Comment, PendingAction, BadgeInfo, RankingUser } from '../types';
import { computeBadge, NONE_BADGE } from '../utils/badge';

const STORAGE_KEY = 'running_club_posts';
const PENDING_KEY = 'running_club_pending';

function getInitialPosts(): Post[] {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
  }
  return [];
}

function getInitialPending(): PendingAction[] {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(PENDING_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
  }
  return [];
}

const posts = writable<Post[]>(getInitialPosts());
const pendingActions = writable<PendingAction[]>(getInitialPending());

posts.subscribe((value) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  }
});

pendingActions.subscribe((value) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(PENDING_KEY, JSON.stringify(value));
  }
});

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function addPendingAction(action: Omit<PendingAction, 'id' | 'retryCount' | 'lastAttempt'>) {
  const pendingAction: PendingAction = {
    id: generateId(),
    retryCount: 0,
    lastAttempt: Date.now(),
    ...action
  };
  pendingActions.update((actions) => [...actions, pendingAction]);
  return pendingAction.id;
}

function removePendingAction(actionId: string) {
  pendingActions.update((actions) => actions.filter((a) => a.id !== actionId));
}

async function simulateNetworkRequest<T>(data: T, simulateError = false): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (simulateError || Math.random() < 0.05) {
        reject(new Error('Network error'));
      } else {
        resolve(data);
      }
    }, 300 + Math.random() * 500);
  });
}

export function addPost(post: Omit<Post, 'id' | 'createdAt' | 'isOptimistic' | 'pendingRetry'>) {
  const optimisticId = generateId();
  const optimisticPost: Post = {
    ...post,
    id: optimisticId,
    createdAt: Date.now(),
    isOptimistic: true,
    pendingRetry: true
  };

  posts.update((current) => [optimisticPost, ...current]);

  const pendingId = addPendingAction({
    type: 'post',
    data: optimisticPost
  });

  (async () => {
    try {
      await simulateNetworkRequest(optimisticPost);
      posts.update((current) =>
        current.map((p) =>
          p.id === optimisticId ? { ...p, isOptimistic: false, pendingRetry: false } : p
        )
      );
      removePendingAction(pendingId);
    } catch {
      posts.update((current) =>
        current.map((p) =>
          p.id === optimisticId ? { ...p, pendingRetry: true } : p
        )
      );
    }
  })();

  return optimisticId;
}

export function toggleLike(postId: string) {
  let actionId: string | null = null;

  posts.update((current) =>
    current.map((p) => {
      if (p.id === postId) {
        const newLiked = !p.likedByMe;
        const change = newLiked ? 1 : -1;
        const optimisticPost = {
          ...p,
          likedByMe: newLiked,
          likes: Math.max(0, p.likes + change)
        };

        actionId = addPendingAction({
          type: 'like',
          data: { postId, liked: newLiked }
        });

        (async () => {
          try {
            await simulateNetworkRequest({ postId, liked: newLiked });
            if (actionId) removePendingAction(actionId);
          } catch {
            posts.update((curr) =>
              curr.map((cp) =>
                cp.id === postId
                  ? { ...cp, likedByMe: !newLiked, likes: Math.max(0, cp.likes - change) }
                  : cp
              )
            );
          }
        })();

        return optimisticPost;
      }
      return p;
    })
  );
}

export function toggleFlower(postId: string) {
  let actionId: string | null = null;

  posts.update((current) =>
    current.map((p) => {
      if (p.id === postId) {
        const newFlowered = !p.floweredByMe;
        const change = newFlowered ? 1 : -1;
        const optimisticPost = {
          ...p,
          floweredByMe: newFlowered,
          flowers: Math.max(0, p.flowers + change)
        };

        actionId = addPendingAction({
          type: 'flower',
          data: { postId, flowered: newFlowered }
        });

        (async () => {
          try {
            await simulateNetworkRequest({ postId, flowered: newFlowered });
            if (actionId) removePendingAction(actionId);
          } catch {
            posts.update((curr) =>
              curr.map((cp) =>
                cp.id === postId
                  ? { ...cp, floweredByMe: !newFlowered, flowers: Math.max(0, cp.flowers - change) }
                  : cp
              )
            );
          }
        })();

        return optimisticPost;
      }
      return p;
    })
  );
}

export function addComment(postId: string, content: string, userId: string, userName: string, userAvatar: string) {
  const optimisticId = generateId();
  const optimisticComment: Comment = {
    id: optimisticId,
    postId,
    userId,
    userName,
    userAvatar,
    content,
    createdAt: Date.now(),
    isOptimistic: true
  };

  posts.update((current) =>
    current.map((p) => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [...p.comments, optimisticComment],
          commentsCount: p.commentsCount + 1
        };
      }
      return p;
    })
  );

  const actionId = addPendingAction({
    type: 'comment',
    data: optimisticComment
  });

  (async () => {
    try {
      await simulateNetworkRequest(optimisticComment);
      posts.update((current) =>
        current.map((p) => {
          if (p.id === postId) {
            return {
              ...p,
              comments: p.comments.map((c) =>
                c.id === optimisticId ? { ...c, isOptimistic: false } : c
              )
            };
          }
          return p;
        })
      );
      removePendingAction(actionId);
    } catch {
      posts.update((current) =>
        current.map((p) => {
          if (p.id === postId) {
            return {
              ...p,
              comments: p.comments.filter((c) => c.id !== optimisticId),
              commentsCount: p.commentsCount - 1
            };
          }
          return p;
        })
      );
    }
  })();

  return optimisticId;
}

export function prependPost(post: Post) {
  posts.update((current) => [post, ...current]);
}

export function loadPosts(newPosts: Post[]) {
  posts.set(newPosts);
}

export function retryPendingActions() {
  const actions = get(pendingActions);
  const now = Date.now();

  actions.forEach((action) => {
    if (now - action.lastAttempt < 5000) return;
    if (action.retryCount >= 5) return;

    pendingActions.update((acts) =>
      acts.map((a) =>
        a.id === action.id
          ? { ...a, retryCount: a.retryCount + 1, lastAttempt: now }
          : a
      )
    );

    (async () => {
      try {
        await simulateNetworkRequest(action.data);
        if (action.type === 'post') {
          const post = action.data as Post;
          posts.update((current) =>
            current.map((p) =>
              p.id === post.id ? { ...p, isOptimistic: false, pendingRetry: false } : p
            )
          );
        }
        removePendingAction(action.id);
      } catch {
        // Will retry next time
      }
    })();
  });
}

export const sortedPosts = derived(posts, ($posts) => {
  return [...$posts].sort((a, b) => b.createdAt - a.createdAt);
});

export const monthlyRanking = derived(posts, ($posts) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const userStats = new Map<
    string,
    { userId: string; userName: string; userAvatar: string; totalDistance: number; runs: number }
  >();

  $posts.forEach((post) => {
    if (post.createdAt >= monthStart) {
      const existing = userStats.get(post.userId);
      if (existing) {
        existing.totalDistance += post.runningData.distance;
        existing.runs += 1;
      } else {
        userStats.set(post.userId, {
          userId: post.userId,
          userName: post.userName,
          userAvatar: post.userAvatar,
          totalDistance: post.runningData.distance,
          runs: 1
        });
      }
    }
  });

  return Array.from(userStats.values())
    .sort((a, b) => b.totalDistance - a.totalDistance)
    .slice(0, 10);
});

function buildWeeklyUserStats($posts: Post[]) {
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const userStats = new Map<
    string,
    { userId: string; userName: string; userAvatar: string; totalDistance: number; runs: number }
  >();

  $posts.forEach((post) => {
    if (post.createdAt >= weekAgo) {
      const existing = userStats.get(post.userId);
      if (existing) {
        existing.totalDistance += post.runningData.distance;
        existing.runs += 1;
      } else {
        userStats.set(post.userId, {
          userId: post.userId,
          userName: post.userName,
          userAvatar: post.userAvatar,
          totalDistance: post.runningData.distance,
          runs: 1
        });
      }
    }
  });

  return userStats;
}

export const weeklyBadgeMap = derived(posts, ($posts): Map<string, BadgeInfo> => {
  const userStats = buildWeeklyUserStats($posts);
  const badgeMap = new Map<string, BadgeInfo>();

  $posts.forEach((post) => {
    if (badgeMap.has(post.userId)) return;
    const stats = userStats.get(post.userId);
    if (stats) {
      badgeMap.set(post.userId, computeBadge(stats.totalDistance));
    } else {
      badgeMap.set(post.userId, NONE_BADGE);
    }
  });

  return badgeMap;
});

export const weeklyRanking = derived(posts, ($posts): RankingUser[] => {
  const userStats = buildWeeklyUserStats($posts);

  return Array.from(userStats.values())
    .map((stats) => ({
      ...stats,
      badge: computeBadge(stats.totalDistance)
    }))
    .sort((a, b) => b.totalDistance - a.totalDistance)
    .slice(0, 10);
});

export function getBadgeForUser(userId: string): BadgeInfo {
  return get(weeklyBadgeMap).get(userId) || NONE_BADGE;
}

export function getPosts(): Post[] {
  return get(posts);
}

export { posts, pendingActions };

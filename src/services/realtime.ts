import { generateRandomPost } from '../utils/mockData';
import { prependPost, retryPendingActions, getBadgeForUser, getPosts } from '../stores/posts';
import { getBadgeChangeText, getBadgeLevel } from '../utils/badge';
import type { Post } from '../types';

interface QueueChangeInfo {
  count: number;
  badgeChangeText: string | null;
}

class RealtimeService {
  private postInterval: number | null = null;
  private retryInterval: number | null = null;
  private isRunning = false;
  private queuedPosts: Post[] = [];
  private onQueueChange: ((info: QueueChangeInfo) => void) | null = null;

  start(onQueueChangeCallback?: (info: QueueChangeInfo) => void) {
    if (this.isRunning) return;

    this.isRunning = true;
    this.onQueueChange = onQueueChangeCallback || null;

    this.postInterval = window.setInterval(() => {
      if (Math.random() > 0.4) {
        const newPost = generateRandomPost();
        this.queuedPosts.push(newPost);

        const badgeChange = this.detectBadgeChange(newPost);

        if (this.onQueueChange) {
          this.onQueueChange({
            count: this.queuedPosts.length,
            badgeChangeText: badgeChange
          });
        }
      }
    }, 5000);

    this.retryInterval = window.setInterval(() => {
      retryPendingActions();
    }, 10000);
  }

  private detectBadgeChange(newPost: Post): string | null {
    const oldBadge = getBadgeForUser(newPost.userId);

    const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
    const allPosts = getPosts();
    const userWeeklyDistance = allPosts
      .filter(p => p.userId === newPost.userId && p.createdAt >= weekAgo)
      .reduce((sum, p) => sum + p.runningData.distance, 0);
    const newWeeklyDistance = userWeeklyDistance + newPost.runningData.distance;

    const newBadgeLevel = getBadgeLevel(newWeeklyDistance);
    return getBadgeChangeText(oldBadge.level, newBadgeLevel);
  }

  flushQueue() {
    if (this.queuedPosts.length === 0) return;

    const posts = [...this.queuedPosts];
    this.queuedPosts = [];

    for (let i = posts.length - 1; i >= 0; i--) {
      prependPost(posts[i]);
    }

    if (this.onQueueChange) {
      this.onQueueChange({ count: 0, badgeChangeText: null });
    }
  }

  getQueueCount(): number {
    return this.queuedPosts.length;
  }

  clearQueue() {
    this.queuedPosts = [];
    if (this.onQueueChange) {
      this.onQueueChange({ count: 0, badgeChangeText: null });
    }
  }

  stop() {
    if (this.postInterval) {
      clearInterval(this.postInterval);
      this.postInterval = null;
    }
    if (this.retryInterval) {
      clearInterval(this.retryInterval);
      this.retryInterval = null;
    }
    this.isRunning = false;
    this.onQueueChange = null;
  }

  isActive(): boolean {
    return this.isRunning;
  }
}

export const realtimeService = new RealtimeService();

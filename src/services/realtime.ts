import { generateRandomPost } from '../utils/mockData';
import { prependPost, retryPendingActions } from '../stores/posts';
import type { Post } from '../types';

class RealtimeService {
  private postInterval: number | null = null;
  private retryInterval: number | null = null;
  private isRunning = false;
  private queuedPosts: Post[] = [];
  private onQueueChange: ((count: number) => void) | null = null;

  start(onQueueChangeCallback?: (count: number) => void) {
    if (this.isRunning) return;

    this.isRunning = true;
    this.onQueueChange = onQueueChangeCallback || null;

    this.postInterval = window.setInterval(() => {
      if (Math.random() > 0.4) {
        const newPost = generateRandomPost();
        this.queuedPosts.push(newPost);
        if (this.onQueueChange) {
          this.onQueueChange(this.queuedPosts.length);
        }
      }
    }, 5000);

    this.retryInterval = window.setInterval(() => {
      retryPendingActions();
    }, 10000);
  }

  flushQueue() {
    if (this.queuedPosts.length === 0) return;

    const posts = [...this.queuedPosts];
    this.queuedPosts = [];

    for (let i = posts.length - 1; i >= 0; i--) {
      prependPost(posts[i]);
    }

    if (this.onQueueChange) {
      this.onQueueChange(0);
    }
  }

  getQueueCount(): number {
    return this.queuedPosts.length;
  }

  clearQueue() {
    this.queuedPosts = [];
    if (this.onQueueChange) {
      this.onQueueChange(0);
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

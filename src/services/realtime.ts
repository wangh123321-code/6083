import { generateRandomPost } from '../utils/mockData';
import { prependPost, retryPendingActions } from '../stores/posts';

class RealtimeService {
  private postInterval: number | null = null;
  private retryInterval: number | null = null;
  private isRunning = false;
  private onNewPost: ((hasNew: boolean) => void) | null = null;

  start(onNewPostCallback?: (hasNew: boolean) => void) {
    if (this.isRunning) return;

    this.isRunning = true;
    this.onNewPost = onNewPostCallback || null;

    this.postInterval = window.setInterval(() => {
      if (Math.random() > 0.4) {
        const newPost = generateRandomPost();
        prependPost(newPost);
        if (this.onNewPost) {
          this.onNewPost(true);
        }
      }
    }, 5000);

    this.retryInterval = window.setInterval(() => {
      retryPendingActions();
    }, 10000);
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
    this.onNewPost = null;
  }

  isActive(): boolean {
    return this.isRunning;
  }
}

export const realtimeService = new RealtimeService();

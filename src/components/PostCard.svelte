<script lang="ts">
  import { addComment, toggleLike, toggleFlower, weeklyBadgeMap } from '../stores/posts';
  import { formatTimeAgo, formatDuration, formatNumber } from '../utils/format';
  import type { Post } from '../types';

  export let post: Post;
  let showComments = false;
  let commentText = '';
  let showImageModal = false;
  let modalImage = '';

  $: badge = $weeklyBadgeMap.get(post.userId);

  function handleLike() {
    toggleLike(post.id);
  }

  function handleFlower() {
    toggleFlower(post.id);
  }

  function handleSubmitComment(e: Event) {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post.id, commentText.trim(), 'me', '我', 'https://ui-avatars.com/api/?name=我&background=FF6B6B&color=fff&size=128');
    commentText = '';
  }

  function openImageModal(src: string) {
    modalImage = src;
    showImageModal = true;
  }

  function closeImageModal() {
    showImageModal = false;
    modalImage = '';
  }
</script>

<article class="post-card" class:optimistic={post.isOptimistic} class:pending={post.pendingRetry}>
  <header class="post-header">
    <img src={post.userAvatar} alt={post.userName} class="avatar" />
    <div class="user-info">
      <span class="user-name">
        {post.userName}
        {#if badge && badge.level !== 'none'}
          <span class="badge-tag" title="{badge.label} · 近7天{badge.weeklyDistance.toFixed(1)}km">{badge.icon} {badge.label}</span>
        {/if}
      </span>
      <span class="post-time">{formatTimeAgo(post.createdAt)}</span>
    </div>
    {#if post.isOptimistic}
      <span class="status-badge syncing">同步中</span>
    {/if}
    {#if post.pendingRetry && !post.isOptimistic}
      <span class="status-badge retry">重试中</span>
    {/if}
  </header>

  <p class="post-content">{post.content}</p>

  {#if post.images.length > 0}
    <div class="image-grid" class:single={post.images.length === 1}>
      {#each post.images as image, i}
        <img
          src={image}
          alt="跑步图片"
          class="post-image"
          loading="lazy"
          on:click={() => openImageModal(image)}
        />
      {/each}
    </div>
  {/if}

  <div class="running-data">
    <div class="data-item">
      <span class="data-value">{post.runningData.distance.toFixed(2)}</span>
      <span class="data-label">公里</span>
    </div>
    <div class="data-item">
      <span class="data-value">{post.runningData.pace}</span>
      <span class="data-label">配速</span>
    </div>
    <div class="data-item">
      <span class="data-value">{formatDuration(post.runningData.duration)}</span>
      <span class="data-label">时长</span>
    </div>
    <div class="data-item">
      <span class="data-value">{post.runningData.avgHeartRate}</span>
      <span class="data-label">心率</span>
    </div>
    <div class="data-item">
      <span class="data-value">{post.runningData.calories}</span>
      <span class="data-label">卡路里</span>
    </div>
  </div>

  <div class="post-actions">
    <button class="action-btn" class:active={post.likedByMe} on:click={handleLike}>
      <span class="icon">👍</span>
      <span>{formatNumber(post.likes)}</span>
    </button>
    <button class="action-btn" on:click={() => showComments = !showComments}>
      <span class="icon">💬</span>
      <span>{formatNumber(post.commentsCount)}</span>
    </button>
    <button class="action-btn" class:active={post.floweredByMe} on:click={handleFlower}>
      <span class="icon">🌸</span>
      <span>{formatNumber(post.flowers)}</span>
    </button>
  </div>

  {#if showComments}
    <div class="comments-section">
      <form class="comment-form" on:submit={handleSubmitComment}>
        <input
          type="text"
          bind:value={commentText}
          placeholder="写评论..."
          class="comment-input"
        />
        <button type="submit" class="comment-submit" disabled={!commentText.trim()}>发送</button>
      </form>
      <div class="comments-list">
        {#each post.comments as comment}
          <div class="comment-item" class:optimistic={comment.isOptimistic}>
            <img src={comment.userAvatar} alt={comment.userName} class="comment-avatar" />
            <div class="comment-content">
              <span class="comment-name">{comment.userName}</span>
              <span class="comment-text">{comment.content}</span>
            </div>
          </div>
        {/each}
      </div>
    </div>
  {/if}
</article>

{#if showImageModal}
  <div class="image-modal" on:click={closeImageModal}>
    <img src={modalImage} alt="大图" class="modal-image" on:click|stopPropagation />
    <button class="modal-close" on:click={closeImageModal}>×</button>
  </div>
{/if}

<style scoped>
  .post-card {
    background: var(--card-bg);
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 16px;
    box-shadow: var(--card-shadow);
    transition: all 0.3s ease;
    border: 1px solid var(--border-color);
  }

  .post-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--card-shadow-hover);
  }

  .optimistic {
    opacity: 0.7;
    animation: pulse 1.5s infinite;
  }

  .pending {
    border-color: var(--warning-color);
  }

  @keyframes pulse {
    0%, 100% { opacity: 0.7; }
    50% { opacity: 1; }
  }

  .post-header {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    gap: 12px;
  }

  .avatar {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    object-fit: cover;
  }

  .user-info {
    display: flex;
    flex-direction: column;
    flex: 1;
  }

  .user-name {
    font-weight: 600;
    color: var(--text-primary);
    font-size: 15px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .badge-tag {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    font-size: 11px;
    font-weight: 500;
    padding: 2px 8px;
    border-radius: 10px;
    background: var(--primary-light);
    color: var(--primary-color);
    white-space: nowrap;
  }

  .post-time {
    font-size: 12px;
    color: var(--text-secondary);
    margin-top: 2px;
  }

  .status-badge {
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 500;
  }

  .syncing {
    background: var(--primary-light);
    color: var(--primary-color);
  }

  .retry {
    background: var(--warning-light);
    color: var(--warning-color);
  }

  .post-content {
    color: var(--text-primary);
    line-height: 1.6;
    margin-bottom: 12px;
    font-size: 14px;
  }

  .image-grid {
    display: grid;
    gap: 8px;
    margin-bottom: 16px;
    border-radius: 12px;
    overflow: hidden;
  }

  .image-grid.single {
    grid-template-columns: 1fr;
  }

  .image-grid:not(.single) {
    grid-template-columns: repeat(3, 1fr);
  }

  .post-image {
    width: 100%;
    aspect-ratio: 1;
    object-fit: cover;
    cursor: pointer;
    transition: transform 0.2s;
    border-radius: 8px;
  }

  .post-image:hover {
    transform: scale(1.02);
  }

  .running-data {
    display: flex;
    justify-content: space-around;
    padding: 16px;
    background: var(--data-bg);
    border-radius: 12px;
    margin-bottom: 16px;
  }

  .data-item {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .data-value {
    font-size: 18px;
    font-weight: 700;
    color: var(--primary-color);
  }

  .data-label {
    font-size: 11px;
    color: var(--text-secondary);
    margin-top: 4px;
  }

  .post-actions {
    display: flex;
    justify-content: space-around;
    padding-top: 12px;
    border-top: 1px solid var(--border-color);
  }

  .action-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border: none;
    background: transparent;
    color: var(--text-secondary);
    cursor: pointer;
    border-radius: 8px;
    transition: all 0.2s;
    font-size: 14px;
  }

  .action-btn:hover {
    background: var(--hover-bg);
    color: var(--text-primary);
  }

  .action-btn.active {
    color: var(--primary-color);
  }

  .action-btn.active .icon {
    animation: bounce 0.3s;
  }

  @keyframes bounce {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.3); }
  }

  .icon {
    font-size: 18px;
  }

  .comments-section {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid var(--border-color);
  }

  .comment-form {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }

  .comment-input {
    flex: 1;
    padding: 10px 14px;
    border: 1px solid var(--border-color);
    border-radius: 20px;
    background: var(--input-bg);
    color: var(--text-primary);
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s;
  }

  .comment-input:focus {
    border-color: var(--primary-color);
  }

  .comment-submit {
    padding: 10px 20px;
    background: var(--primary-color);
    color: white;
    border: none;
    border-radius: 20px;
    cursor: pointer;
    font-weight: 500;
    transition: opacity 0.2s;
  }

  .comment-submit:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .comments-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .comment-item {
    display: flex;
    gap: 10px;
  }

  .comment-item.optimistic {
    opacity: 0.6;
  }

  .comment-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .comment-content {
    flex: 1;
    background: var(--comment-bg);
    padding: 10px 14px;
    border-radius: 0 12px 12px 12px;
  }

  .comment-name {
    font-weight: 600;
    font-size: 13px;
    color: var(--text-primary);
    margin-right: 8px;
  }

  .comment-text {
    font-size: 13px;
    color: var(--text-primary);
  }

  .image-modal {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.9);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .modal-image {
    max-width: 90vw;
    max-height: 90vh;
    border-radius: 8px;
  }

  .modal-close {
    position: absolute;
    top: 24px;
    right: 24px;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    color: white;
    border: none;
    font-size: 32px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }

  .modal-close:hover {
    background: rgba(255, 255, 255, 0.3);
  }
</style>

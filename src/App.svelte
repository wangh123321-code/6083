<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { filteredPosts } from './stores/filter';
  import { loadPosts } from './stores/posts';
  import { theme } from './stores/theme';
  import { realtimeService } from './services/realtime';
  import { generatePosts } from './utils/mockData';
  import CreatePost from './components/CreatePost.svelte';
  import FilterBar from './components/FilterBar.svelte';
  import VirtualScroll from './components/VirtualScroll.svelte';
  import RankingBoard from './components/RankingBoard.svelte';
  import ThemeToggle from './components/ThemeToggle.svelte';
  import NewPostNotice from './components/NewPostNotice.svelte';

  let newPostCount = 0;
  let latestBadgeChange: string | null = null;
  let virtualScrollRef: VirtualScroll;
  let showBackToTop = false;

  let currentFilteredPosts: typeof $filteredPosts = [];
  let currentTheme: typeof $theme;

  $: {
    currentFilteredPosts = $filteredPosts;
    currentTheme = $theme;
  }

  function handleQueueChange(info: { count: number; badgeChangeText: string | null }) {
    newPostCount = info.count;
    if (info.badgeChangeText) {
      latestBadgeChange = info.badgeChangeText;
    }
  }

  function handleFlushAndScroll() {
    realtimeService.flushQueue();
    newPostCount = 0;
    latestBadgeChange = null;
    if (virtualScrollRef) {
      virtualScrollRef.scrollToTop();
    }
  }

  function handlePostPublished() {
    requestAnimationFrame(() => {
      if (virtualScrollRef) {
        virtualScrollRef.scrollToTop();
      }
    });
  }

  onMount(() => {
    const savedTheme = localStorage.getItem('running_club_theme');
    if (savedTheme) {
      const parsed = JSON.parse(savedTheme);
      if (parsed.isDark) {
        document.documentElement.classList.add('dark');
      }
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.add('dark');
    }

    const savedPosts = localStorage.getItem('running_club_posts');
    if (!savedPosts || JSON.parse(savedPosts).length === 0) {
      const initialPosts = generatePosts(200);
      loadPosts(initialPosts);
    }

    realtimeService.start(handleQueueChange);
  });

  onDestroy(() => {
    realtimeService.stop();
  });
</script>

<div class="app-layout" class:dark={currentTheme?.isDark}>
  <header class="app-header">
    <div class="header-content">
      <div class="logo">
        <span class="logo-icon">🏃</span>
        <h1>跑团动态墙</h1>
      </div>
      <div class="header-actions">
        <div class="realtime-status">
          <span class="status-dot"></span>
          <span>实时更新中</span>
        </div>
        <ThemeToggle />
      </div>
    </div>
  </header>

  <NewPostNotice newCount={newPostCount} badgeChangeText={latestBadgeChange} on:click={handleFlushAndScroll} />

  <main class="app-main">
    <div class="main-content">
      <div class="feed-column">
        <CreatePost on:published={handlePostPublished} />
        <FilterBar />

        <div class="feed-stats">
          <span>共 {currentFilteredPosts.length} 条动态</span>
          {#if currentFilteredPosts.length === 0}
            <span class="empty-hint">暂无符合条件的动态，试试调整筛选条件</span>
          {/if}
        </div>

        <div class="virtual-scroll-wrapper">
          {#if currentFilteredPosts.length > 0}
            <VirtualScroll
              bind:this={virtualScrollRef}
              items={currentFilteredPosts}
              itemHeight={420}
              buffer={8}
            />
          {:else}
            <div class="empty-state">
              <div class="empty-icon">🏃‍♂️</div>
              <h3>还没有跑步动态</h3>
              <p>发布你的第一条跑步记录，和跑友们一起分享吧！</p>
            </div>
          {/if}
        </div>
      </div>

      <aside class="sidebar">
        <div class="sidebar-sticky">
          <RankingBoard />

          <div class="sidebar-card">
            <h3>💡 使用说明</h3>
            <ul class="tips-list">
              <li>📷 上传跑步截图，自动压缩到200KB以内</li>
              <li>📊 支持按距离、配速、日期筛选动态</li>
              <li>👍 点赞、评论、打赏小红花互动</li>
              <li>🌙 支持暗黑模式，保护眼睛</li>
              <li>⚡ 虚拟滚动，1000条动态不卡顿</li>
              <li>🔄 网络异常自动重试，数据不丢失</li>
            </ul>
          </div>

          <div class="sidebar-card">
            <h3>📈 本月统计</h3>
            <div class="stats-grid">
              <div class="stat-item">
                <span class="stat-value">{currentFilteredPosts.filter(p => {
                  const now = new Date();
                  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
                  return p.createdAt >= monthStart;
                }).length}</span>
                <span class="stat-label">本月动态</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{Math.round(currentFilteredPosts.filter(p => {
                  const now = new Date();
                  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
                  return p.createdAt >= monthStart;
                }).reduce((sum, p) => sum + p.runningData.distance, 0))}</span>
                <span class="stat-label">总跑量(公里)</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </main>

  {#if newPostCount > 0}
    <button class="back-to-top" on:click={handleFlushAndScroll}>
      <span>↑ {newPostCount} 条新动态</span>
    </button>
  {/if}
</div>

<style scoped>
  .app-layout {
    min-height: 100vh;
    background: var(--bg);
    transition: background-color 0.3s ease;
  }

  .app-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 50;
    background: var(--card-bg);
    border-bottom: 1px solid var(--border-color);
    backdrop-filter: blur(10px);
  }

  .header-content {
    max-width: 1200px;
    margin: 0 auto;
    padding: 16px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .logo-icon {
    font-size: 32px;
  }

  .logo h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
    background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .realtime-status {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--text-secondary);
  }

  .status-dot {
    width: 8px;
    height: 8px;
    background: var(--success-color);
    border-radius: 50%;
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0%, 100% {
      transform: scale(1);
      opacity: 1;
    }
    50% {
      transform: scale(1.2);
      opacity: 0.7;
    }
  }

  .app-main {
    padding-top: 72px;
    max-width: 1200px;
    margin: 0 auto;
    padding-left: 24px;
    padding-right: 24px;
    padding-bottom: 24px;
  }

  .main-content {
    display: grid;
    grid-template-columns: 1fr 320px;
    gap: 24px;
    align-items: flex-start;
  }

  .feed-column {
    min-width: 0;
  }

  .feed-stats {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    margin-bottom: 12px;
    font-size: 13px;
    color: var(--text-secondary);
  }

  .empty-hint {
    color: var(--warning-color);
  }

  .virtual-scroll-wrapper {
    height: calc(100vh - 380px);
    min-height: 500px;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
    text-align: center;
    color: var(--text-secondary);
  }

  .empty-icon {
    font-size: 64px;
    margin-bottom: 16px;
    opacity: 0.5;
  }

  .empty-state h3 {
    margin: 0 0 8px 0;
    font-size: 18px;
    color: var(--text-primary);
  }

  .empty-state p {
    margin: 0;
    font-size: 14px;
  }

  .sidebar {
    position: sticky;
    top: 96px;
  }

  .sidebar-sticky {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .sidebar-card {
    background: var(--card-bg);
    border-radius: 16px;
    padding: 20px;
    box-shadow: var(--card-shadow);
    border: 1px solid var(--border-color);
  }

  .sidebar-card h3 {
    margin: 0 0 16px 0;
    font-size: 16px;
    color: var(--text-primary);
  }

  .tips-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .tips-list li {
    font-size: 13px;
    color: var(--text-secondary);
    line-height: 1.5;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .stat-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .stat-value {
    font-size: 28px;
    font-weight: 700;
    color: var(--primary-color);
  }

  .stat-label {
    font-size: 12px;
    color: var(--text-secondary);
  }

  .back-to-top {
    position: fixed;
    bottom: 24px;
    right: 24px;
    padding: 12px 20px;
    background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
    color: white;
    border: none;
    border-radius: 24px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    box-shadow: 0 4px 20px rgba(255, 107, 107, 0.4);
    z-index: 40;
    animation: slideUp 0.3s ease;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .back-to-top:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 24px rgba(255, 107, 107, 0.5);
  }

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 900px) {
    .main-content {
      grid-template-columns: 1fr;
    }

    .sidebar {
      position: static;
      order: -1;
    }

    .virtual-scroll-wrapper {
      height: calc(100vh - 520px);
      min-height: 400px;
    }
  }

  @media (max-width: 600px) {
    .header-content {
      padding: 12px 16px;
    }

    .logo h1 {
      font-size: 18px;
    }

    .logo-icon {
      font-size: 24px;
    }

    .realtime-status span:not(.status-dot) {
      display: none;
    }

    .app-main {
      padding: 64px 12px 16px;
    }

    .virtual-scroll-wrapper {
      height: calc(100vh - 480px);
      min-height: 350px;
    }
  }
</style>

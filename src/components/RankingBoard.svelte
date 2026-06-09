<script lang="ts">
  import { monthlyRanking, weeklyRanking } from '../stores/posts';
  import { formatNumber } from '../utils/format';

  function getMedalEmoji(index: number): string {
    switch (index) {
      case 0:
        return '🥇';
      case 1:
        return '🥈';
      case 2:
        return '🥉';
      default:
        return `${index + 1}`;
    }
  }
</script>

<div class="ranking-board">
  <div class="ranking-header">
    <span class="ranking-icon">🏆</span>
    <h3>本月跑量排行榜</h3>
  </div>

  <div class="ranking-list">
    {#if $monthlyRanking.length === 0}
      <div class="empty-state">
        <p>本月还没有跑步记录，成为第一个上榜的跑者吧！</p>
      </div>
    {:else}
      {#each $monthlyRanking as user, index}
        <div class="ranking-item" class:top-three={index < 3}>
          <span class="rank-number">{getMedalEmoji(index)}</span>
          <img src={user.userAvatar} alt={user.userName} class="user-avatar" />
          <div class="user-info">
            <span class="user-name">{user.userName}</span>
            <span class="user-stats">{user.runs} 次跑步</span>
          </div>
          <div class="distance-info">
            <span class="distance-value">{user.totalDistance.toFixed(1)}</span>
            <span class="distance-unit">公里</span>
          </div>
        </div>
      {/each}
    {/if}
  </div>

  <div class="ranking-header weekly-header">
    <span class="ranking-icon">🎖️</span>
    <h3>周跑量勋章榜</h3>
  </div>

  <div class="ranking-list">
    {#if $weeklyRanking.length === 0}
      <div class="empty-state">
        <p>本周还没有跑步记录，快来打卡吧！</p>
      </div>
    {:else}
      {#each $weeklyRanking as user, index}
        <div class="ranking-item" class:top-three={index < 3}>
          <span class="rank-number">{getMedalEmoji(index)}</span>
          <img src={user.userAvatar} alt={user.userName} class="user-avatar" />
          <div class="user-info">
            <span class="user-name">
              {user.userName}
              {#if user.badge.level !== 'none'}
                <span class="badge-inline">{user.badge.icon}</span>
              {/if}
            </span>
            <span class="user-stats">近7天 {user.totalDistance.toFixed(1)}km · {user.badge.label}</span>
          </div>
          <div class="distance-info">
            <span class="distance-value">{user.totalDistance.toFixed(1)}</span>
            <span class="distance-unit">公里</span>
          </div>
        </div>
      {/each}
    {/if}
  </div>
</div>

<style scoped>
  .ranking-board {
    background: var(--card-bg);
    border-radius: 16px;
    padding: 20px;
    box-shadow: var(--card-shadow);
    border: 1px solid var(--border-color);
  }

  .ranking-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--border-color);
  }

  .weekly-header {
    margin-top: 20px;
  }

  .ranking-icon {
    font-size: 24px;
  }

  .ranking-header h3 {
    margin: 0;
    font-size: 18px;
    color: var(--text-primary);
    font-weight: 600;
  }

  .ranking-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .ranking-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border-radius: 12px;
    transition: all 0.2s;
  }

  .ranking-item:hover {
    background: var(--hover-bg);
  }

  .ranking-item.top-three {
    background: var(--primary-light);
    font-weight: 600;
  }

  .rank-number {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 700;
    color: var(--text-secondary);
  }

  .user-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
  }

  .user-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .user-name {
    font-size: 14px;
    color: var(--text-primary);
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .badge-inline {
    font-size: 14px;
  }

  .user-stats {
    font-size: 12px;
    color: var(--text-secondary);
  }

  .distance-info {
    display: flex;
    align-items: baseline;
    gap: 2px;
  }

  .distance-value {
    font-size: 18px;
    font-weight: 700;
    color: var(--primary-color);
  }

  .distance-unit {
    font-size: 12px;
    color: var(--text-secondary);
  }

  .empty-state {
    text-align: center;
    padding: 32px 16px;
    color: var(--text-secondary);
    font-size: 14px;
  }

  .empty-state p {
    margin: 0;
  }
</style>

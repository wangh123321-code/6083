<script lang="ts">
  export let newCount: number;
  export let badgeChangeText: string | null = null;

  function handleClick() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
</script>

{#if newCount > 0}
  <button class="new-post-notice" on:click={handleClick}>
    <span class="pulse-dot"></span>
    <span>有 {newCount} 条新动态，点击查看</span>
    {#if badgeChangeText}
      <span class="badge-change">{badgeChangeText}</span>
    {/if}
    <span class="arrow">↑</span>
  </button>
{/if}

<style scoped>
  .new-post-notice {
    position: fixed;
    top: 80px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 24px;
    background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
    color: white;
    border: none;
    border-radius: 24px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    box-shadow: 0 4px 20px rgba(255, 107, 107, 0.4);
    z-index: 100;
    animation: slideDown 0.3s ease;
    transition: transform 0.2s, box-shadow 0.2s;
    max-width: 90vw;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .new-post-notice:hover {
    transform: translateX(-50%) translateY(-2px);
    box-shadow: 0 6px 24px rgba(255, 107, 107, 0.5);
  }

  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(-20px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }

  .pulse-dot {
    width: 8px;
    height: 8px;
    background: white;
    border-radius: 50%;
    animation: pulse 1.5s infinite;
    flex-shrink: 0;
  }

  @keyframes pulse {
    0%, 100% {
      transform: scale(1);
      opacity: 1;
    }
    50% {
      transform: scale(1.5);
      opacity: 0.7;
    }
  }

  .badge-change {
    font-size: 12px;
    padding: 2px 8px;
    background: rgba(255, 255, 255, 0.25);
    border-radius: 10px;
    white-space: nowrap;
  }

  .arrow {
    font-size: 16px;
    animation: bounce 1s infinite;
    flex-shrink: 0;
  }

  @keyframes bounce {
    0%, 100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-3px);
    }
  }
</style>

<script lang="ts">
  import { theme, toggleTheme } from '../stores/theme';
</script>

<button class="theme-toggle" on:click={toggleTheme} title={$theme.isDark ? '切换到浅色模式' : '切换到深色模式'}>
  {#if $theme.isDark}
    <span class="theme-icon">☀️</span>
  {:else}
    <span class="theme-icon">🌙</span>
  {/if}
</button>

<style scoped>
  .theme-toggle {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: none;
    background: var(--card-bg);
    color: var(--text-primary);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: var(--card-shadow);
    transition: all 0.3s ease;
    border: 1px solid var(--border-color);
  }

  .theme-toggle:hover {
    transform: rotate(15deg) scale(1.1);
    background: var(--hover-bg);
  }

  .theme-icon {
    font-size: 20px;
  }
</style>

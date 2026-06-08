<script lang="ts">
  import { filter, sortType, resetFilter, setSort } from '../stores/filter';
  import type { SortType } from '../types';

  let showFilters = false;
  let minDistance: string = '';
  let maxDistance: string = '';
  let minPace: string = '';
  let maxPace: string = '';
  let dateFrom: string = '';
  let dateTo: string = '';

  const sortOptions: { value: SortType; label: string; icon: string }[] = [
    { value: 'time', label: '最新', icon: '🕐' },
    { value: 'distance', label: '距离', icon: '📏' },
    { value: 'pace', label: '配速', icon: '⚡' }
  ];

  function applyFilter() {
    filter.set({
      minDistance: minDistance ? parseFloat(minDistance) : null,
      maxDistance: maxDistance ? parseFloat(maxDistance) : null,
      minPace: minPace ? parseFloat(minPace) : null,
      maxPace: maxPace ? parseFloat(maxPace) : null,
      dateFrom: dateFrom ? new Date(dateFrom).getTime() : null,
      dateTo: dateTo ? new Date(dateTo).getTime() + 86400000 : null
    });
  }

  function handleReset() {
    minDistance = '';
    maxDistance = '';
    minPace = '';
    maxPace = '';
    dateFrom = '';
    dateTo = '';
    resetFilter();
  }

  $: hasActiveFilter = $filter.minDistance !== null ||
    $filter.maxDistance !== null ||
    $filter.minPace !== null ||
    $filter.maxPace !== null ||
    $filter.dateFrom !== null ||
    $filter.dateTo !== null;
</script>

<div class="filter-bar">
  <div class="sort-buttons">
    {#each sortOptions as option}
      <button
        class="sort-btn"
        class:active={$sortType === option.value}
        on:click={() => setSort(option.value)}
      >
        <span>{option.icon}</span>
        <span>{option.label}</span>
      </button>
    {/each}
  </div>

  <div class="filter-actions">
    <button
      class="filter-toggle"
      class:active={showFilters || hasActiveFilter}
      on:click={() => showFilters = !showFilters}
    >
      <span>🔍</span>
      <span>筛选</span>
      {#if hasActiveFilter}
        <span class="filter-badge"></span>
      {/if}
    </button>
  </div>

  {#if showFilters}
    <div class="filter-panel">
      <div class="filter-section">
        <h4>跑步距离 (公里)</h4>
        <div class="filter-inputs">
          <input
            type="number"
            placeholder="最小"
            bind:value={minDistance}
            on:input={applyFilter}
          />
          <span class="dash">-</span>
          <input
            type="number"
            placeholder="最大"
            bind:value={maxDistance}
            on:input={applyFilter}
          />
        </div>
      </div>

      <div class="filter-section">
        <h4>配速 (分/公里)</h4>
        <div class="filter-inputs">
          <input
            type="number"
            step="0.01"
            placeholder="最快"
            bind:value={minPace}
            on:input={applyFilter}
          />
          <span class="dash">-</span>
          <input
            type="number"
            step="0.01"
            placeholder="最慢"
            bind:value={maxPace}
            on:input={applyFilter}
          />
        </div>
      </div>

      <div class="filter-section">
        <h4>日期范围</h4>
        <div class="filter-inputs">
          <input
            type="date"
            bind:value={dateFrom}
            on:input={applyFilter}
          />
          <span class="dash">-</span>
          <input
            type="date"
            bind:value={dateTo}
            on:input={applyFilter}
          />
        </div>
      </div>

      <button class="reset-btn" on:click={handleReset}>重置筛选</button>
    </div>
  {/if}
</div>

<style scoped>
  .filter-bar {
    background: var(--card-bg);
    border-radius: 16px;
    padding: 16px;
    margin-bottom: 16px;
    box-shadow: var(--card-shadow);
    border: 1px solid var(--border-color);
  }

  .sort-buttons {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .sort-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border: 1px solid var(--border-color);
    background: transparent;
    color: var(--text-secondary);
    border-radius: 20px;
    cursor: pointer;
    font-size: 14px;
    transition: all 0.2s;
  }

  .sort-btn:hover {
    background: var(--hover-bg);
    color: var(--text-primary);
  }

  .sort-btn.active {
    background: var(--primary-color);
    color: white;
    border-color: var(--primary-color);
  }

  .filter-actions {
    margin-top: 12px;
    display: flex;
    justify-content: flex-end;
  }

  .filter-toggle {
    position: relative;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border: 1px solid var(--border-color);
    background: transparent;
    color: var(--text-secondary);
    border-radius: 20px;
    cursor: pointer;
    font-size: 14px;
    transition: all 0.2s;
  }

  .filter-toggle:hover {
    background: var(--hover-bg);
    color: var(--text-primary);
  }

  .filter-toggle.active {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  .filter-badge {
    width: 8px;
    height: 8px;
    background: var(--primary-color);
    border-radius: 50%;
    margin-left: 4px;
  }

  .filter-panel {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    gap: 16px;
    animation: slideDown 0.2s ease;
  }

  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .filter-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .filter-section h4 {
    margin: 0;
    font-size: 13px;
    color: var(--text-secondary);
    font-weight: 500;
  }

  .filter-inputs {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .filter-inputs input {
    flex: 1;
    padding: 10px 12px;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background: var(--input-bg);
    color: var(--text-primary);
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s;
  }

  .filter-inputs input:focus {
    border-color: var(--primary-color);
  }

  .dash {
    color: var(--text-secondary);
  }

  .reset-btn {
    align-self: flex-start;
    padding: 8px 20px;
    background: transparent;
    color: var(--text-secondary);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
    transition: all 0.2s;
  }

  .reset-btn:hover {
    background: var(--hover-bg);
    color: var(--text-primary);
  }
</style>

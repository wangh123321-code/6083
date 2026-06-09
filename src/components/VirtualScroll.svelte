<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import type { Post } from '../types';
  import PostCard from './PostCard.svelte';

  export let items: Post[] = [];
  export let itemHeight = 400;
  export let buffer = 5;

  let containerElement: HTMLElement;
  let scrollTop = 0;
  let containerHeight = 0;

  $: visibleCount = Math.ceil(containerHeight / itemHeight) + buffer * 2;
  $: startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - buffer);
  $: endIndex = Math.min(items.length, startIndex + visibleCount);
  $: visibleItems = items.slice(startIndex, endIndex);
  $: topOffset = startIndex * itemHeight;
  $: totalHeight = items.length * itemHeight;

  function handleScroll() {
    scrollTop = containerElement.scrollTop;
  }

  function updateContainerHeight() {
    if (containerElement) {
      containerHeight = containerElement.clientHeight;
    }
  }

  export function scrollToTop() {
    if (containerElement) {
      containerElement.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  export function isAtTop(): boolean {
    return containerElement ? containerElement.scrollTop < 100 : true;
  }

  let resizeObserver: ResizeObserver | null = null;

  onMount(() => {
    updateContainerHeight();
    resizeObserver = new ResizeObserver(updateContainerHeight);
    if (containerElement) {
      resizeObserver.observe(containerElement);
    }
    window.addEventListener('resize', updateContainerHeight);
  });

  onDestroy(() => {
    if (resizeObserver) {
      resizeObserver.disconnect();
    }
    window.removeEventListener('resize', updateContainerHeight);
  });
</script>

<div class="virtual-scroll-container" bind:this={containerElement} on:scroll={handleScroll}>
  <div class="virtual-scroll-spacer" style="height: {totalHeight}px;">
    <div class="virtual-scroll-content" style="transform: translateY({topOffset}px);">
      {#each visibleItems as post (post.id)}
        <div class="virtual-item" style="min-height: {itemHeight}px;">
          <PostCard {post} />
        </div>
      {/each}
    </div>
  </div>
</div>

<style scoped>
  .virtual-scroll-container {
    height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
  }

  .virtual-scroll-container::-webkit-scrollbar {
    width: 8px;
  }

  .virtual-scroll-container::-webkit-scrollbar-track {
    background: var(--scrollbar-track);
    border-radius: 4px;
  }

  .virtual-scroll-container::-webkit-scrollbar-thumb {
    background: var(--scrollbar-thumb);
    border-radius: 4px;
  }

  .virtual-scroll-container::-webkit-scrollbar-thumb:hover {
    background: var(--scrollbar-thumb-hover);
  }

  .virtual-scroll-spacer {
    position: relative;
    width: 100%;
  }

  .virtual-scroll-content {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    will-change: transform;
  }

  .virtual-item {
    contain: layout style paint;
  }
</style>

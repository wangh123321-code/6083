<script lang="ts">
  import { addPost } from '../stores/posts';
  import { compressImage, validateImageFile, formatFileSize, getBase64Size } from '../utils/imageCompressor';
  import { formatPace } from '../utils/format';
  import type { RunningData } from '../types';

  import { createEventDispatcher } from 'svelte';
  const dispatch = createEventDispatcher();

  let content = '';
  let images: string[] = [];
  let imageFiles: File[] = [];
  let imageSizeLabels: string[] = [];
  let isExpanded = false;
  let isUploading = false;
  let uploadError = '';
  let showRunningData = false;

  let distance = 10;
  let duration = 60;
  let avgHeartRate = 140;
  let calories = 600;
  let elevation = 50;

  const computedAvgPace = duration > 0 && distance > 0 ? duration / 60 / distance : 0;

  async function handleFileSelect(e: Event) {
    const input = e.target as HTMLInputElement;
    const files = input.files;
    if (!files) return;

    uploadError = '';
    isUploading = true;

    try {
      for (const file of Array.from(files)) {
        const validation = validateImageFile(file);
        if (!validation.valid) {
          uploadError = validation.error || '图片验证失败';
          continue;
        }

        if (images.length >= 9) {
          uploadError = '最多只能上传9张图片';
          break;
        }

        const compressed = await compressImage(file);
        const compressedSize = getBase64Size(compressed);
        const maxBytes = 200 * 1024;

        if (compressedSize > maxBytes) {
          uploadError = `图片压缩后仍有 ${formatFileSize(compressedSize)}，超过 200KB 限制，请选择更小的图片`;
          continue;
        }

        images.push(compressed);
        imageFiles.push(file);
        imageSizeLabels.push(formatFileSize(compressedSize));
      }
    } catch (err) {
      uploadError = '图片处理失败，请重试';
      console.error(err);
    } finally {
      isUploading = false;
      input.value = '';
    }
  }

  function removeImage(index: number) {
    images.splice(index, 1);
    imageFiles.splice(index, 1);
    imageSizeLabels.splice(index, 1);
  }

  function handleSubmit(e: Event) {
    e.preventDefault();
    if (!content.trim() && images.length === 0) return;

    const runningData: RunningData = {
      distance: Number(distance) || 0,
      duration: Number(duration) * 60 || 0,
      pace: formatPace(computedAvgPace),
      avgPace: Math.round(computedAvgPace * 100) / 100,
      avgHeartRate: Number(avgHeartRate) || 0,
      maxHeartRate: Math.round(Number(avgHeartRate) * 1.2) || 0,
      calories: Number(calories) || 0,
      elevation: Number(elevation) || 0
    };

    addPost({
      userId: 'me',
      userName: '我',
      userAvatar: 'https://ui-avatars.com/api/?name=我&background=FF6B6B&color=fff&size=128',
      content: content.trim(),
      images: [...images],
      runningData,
      likes: 0,
      likedByMe: false,
      flowers: 0,
      floweredByMe: false,
      comments: [],
      commentsCount: 0
    });

    content = '';
    images = [];
    imageFiles = [];
    imageSizeLabels = [];
    isExpanded = false;
    showRunningData = false;
    distance = 10;
    duration = 60;
    avgHeartRate = 140;
    calories = 600;
    elevation = 50;

    dispatch('published');
  }

  function toggleExpand() {
    isExpanded = !isExpanded;
  }
</script>

<div class="create-post">
  <div class="create-header" on:click={toggleExpand}>
    <img src="https://ui-avatars.com/api/?name=我&background=FF6B6B&color=fff&size=128" alt="我" class="avatar" />
    <input
      type="text"
      placeholder="分享你的跑步记录..."
      class="create-input"
      readonly
      on:focus={toggleExpand}
    />
    <button class="quick-run" type="button" on:click|stopPropagation={toggleExpand}>
      🏃 发布动态
    </button>
  </div>

  {#if isExpanded}
    <form class="create-form" on:submit={handleSubmit}>
      <textarea
        bind:value={content}
        placeholder="今天跑得怎么样？分享一下你的感受..."
        class="content-textarea"
        rows={4}
      ></textarea>

      {#if images.length > 0}
        <div class="image-preview-grid">
          {#each images as image, index}
            <div class="image-preview-item">
              <img src={image} alt="预览" class="preview-image" />
              <span class="image-size-label">{imageSizeLabels[index] || ''}</span>
              <button type="button" class="remove-image" on:click={() => removeImage(index)}>×</button>
            </div>
          {/each}
        </div>
      {/if}

      <div class="form-actions">
        <label class="upload-btn">
          <input
            type="file"
            accept="image/*"
            multiple
            on:change={handleFileSelect}
            disabled={isUploading || images.length >= 9}
            hidden
          />
          <span class="upload-icon">📷</span>
          <span>{isUploading ? '上传中...' : '上传图片 (≤200KB)'}</span>
        </label>

        <button
          type="button"
          class="toggle-running-data"
          on:click={() => showRunningData = !showRunningData}
          class:active={showRunningData}
        >
          <span>📊</span>
          <span>跑步数据</span>
        </button>
      </div>

      {#if uploadError}
        <p class="error-text">{uploadError}</p>
      {/if}

      {#if showRunningData}
        <div class="running-data-form">
          <div class="form-row">
            <label>
              <span>跑步距离 (公里)</span>
              <input type="number" step="0.01" min="0" bind:value={distance} />
            </label>
            <label>
              <span>时长 (分钟)</span>
              <input type="number" step="1" min="0" bind:value={duration} />
            </label>
          </div>
          <div class="form-row">
            <label>
              <span>平均配速</span>
              <input type="text" value={formatPace(computedAvgPace)} readonly class="readonly-input" />
            </label>
            <label>
              <span>平均心率</span>
              <input type="number" step="1" min="0" max="220" bind:value={avgHeartRate} />
            </label>
          </div>
          <div class="form-row">
            <label>
              <span>卡路里</span>
              <input type="number" step="1" min="0" bind:value={calories} />
            </label>
            <label>
              <span>海拔 (米)</span>
              <input type="number" step="1" min="0" bind:value={elevation} />
            </label>
          </div>
        </div>
      {/if}

      <div class="submit-row">
        <button type="button" class="cancel-btn" on:click={toggleExpand}>取消</button>
        <button
          type="submit"
          class="submit-btn"
          disabled={!content.trim() && images.length === 0}
        >
          发布
        </button>
      </div>
    </form>
  {/if}
</div>

<style scoped>
  .create-post {
    background: var(--card-bg);
    border-radius: 16px;
    padding: 16px;
    margin-bottom: 16px;
    box-shadow: var(--card-shadow);
    border: 1px solid var(--border-color);
  }

  .create-header {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .avatar {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .create-input {
    flex: 1;
    padding: 12px 16px;
    border: 1px solid var(--border-color);
    border-radius: 22px;
    background: var(--input-bg);
    color: var(--text-primary);
    font-size: 14px;
    cursor: pointer;
    outline: none;
  }

  .create-input:focus {
    border-color: var(--primary-color);
  }

  .quick-run {
    padding: 10px 20px;
    background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
    color: white;
    border: none;
    border-radius: 22px;
    cursor: pointer;
    font-weight: 500;
    font-size: 14px;
    transition: transform 0.2s, box-shadow 0.2s;
    white-space: nowrap;
  }

  .quick-run:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(255, 107, 107, 0.4);
  }

  .create-form {
    margin-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .content-textarea {
    width: 100%;
    padding: 12px 16px;
    border: 1px solid var(--border-color);
    border-radius: 12px;
    background: var(--input-bg);
    color: var(--text-primary);
    font-size: 14px;
    resize: vertical;
    outline: none;
    font-family: inherit;
    transition: border-color 0.2s;
  }

  .content-textarea:focus {
    border-color: var(--primary-color);
  }

  .image-preview-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .image-preview-item {
    position: relative;
    aspect-ratio: 1;
    border-radius: 8px;
    overflow: hidden;
  }

  .preview-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .image-size-label {
    position: absolute;
    bottom: 4px;
    left: 4px;
    padding: 2px 8px;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    font-size: 11px;
    border-radius: 4px;
    pointer-events: none;
  }

  .remove-image {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.6);
    color: white;
    border: none;
    cursor: pointer;
    font-size: 18px;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .remove-image:hover {
    background: rgba(0, 0, 0, 0.8);
  }

  .form-actions {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
  }

  .upload-btn,
  .toggle-running-data {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 16px;
    background: var(--hover-bg);
    color: var(--text-primary);
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
    transition: background 0.2s;
  }

  .upload-btn:hover,
  .toggle-running-data:hover {
    background: var(--data-bg);
  }

  .toggle-running-data.active {
    background: var(--primary-light);
    color: var(--primary-color);
  }

  .upload-icon {
    font-size: 18px;
  }

  .upload-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .error-text {
    color: var(--error-color);
    font-size: 13px;
    margin: 0;
  }

  .running-data-form {
    background: var(--data-bg);
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .running-data-form label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12px;
    color: var(--text-secondary);
  }

  .running-data-form input {
    padding: 10px 12px;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background: var(--input-bg);
    color: var(--text-primary);
    font-size: 14px;
    outline: none;
  }

  .running-data-form input:focus {
    border-color: var(--primary-color);
  }

  .readonly-input {
    background: var(--hover-bg) !important;
    color: var(--primary-color) !important;
    font-weight: 600;
  }

  .submit-row {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--border-color);
  }

  .cancel-btn {
    padding: 10px 24px;
    background: transparent;
    color: var(--text-secondary);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
    transition: all 0.2s;
  }

  .cancel-btn:hover {
    background: var(--hover-bg);
    color: var(--text-primary);
  }

  .submit-btn {
    padding: 10px 32px;
    background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    transition: all 0.2s;
  }

  .submit-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(255, 107, 107, 0.4);
  }

  .submit-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>

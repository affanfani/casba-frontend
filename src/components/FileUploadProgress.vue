<template>
  <div class="file-progress-container">
    <div
      v-for="file in files"
      :key="file.name"
      class="file-progress-item"
      :class="{
        uploading: getFileProgress(file.name)?.status === 'uploading',
        completed: getFileProgress(file.name)?.status === 'completed',
        error: getFileProgress(file.name)?.status === 'error',
      }"
    >
      <div class="file-info">
        <div class="file-header">
          <span class="file-name">{{ file.name }}</span>
          <div class="file-status">
            <span
              v-if="getFileProgress(file.name)?.status === 'completed'"
              class="status-icon completed"
              >✓</span
            >
            <span
              v-else-if="getFileProgress(file.name)?.status === 'error'"
              class="status-icon error"
              >✕</span
            >
          </div>
        </div>
        <div class="file-meta">
          <span class="file-size">{{ formatFileSize(file.size) }}</span>
        </div>
      </div>

      <!-- Progress bar with percentage beside it -->
      <div
        v-if="isUploading || getFileProgress(file.name)?.status === 'completed'"
        class="progress-section"
      >
        <div class="progress-bar-container">
          <div
            class="progress-bar"
            :style="{
              width: (getFileProgress(file.name)?.progress || 0) + '%',
            }"
          ></div>
        </div>
        <span v-if="isUploading" class="progress-percentage">
          {{ getFileProgress(file.name)?.progress || 0 }}%
        </span>
      </div>

      <!-- Error message -->
      <div
        v-if="getFileProgress(file.name)?.status === 'error'"
        class="error-message"
      >
        {{ getFileProgress(file.name)?.error }}
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  files: {
    type: Array,
    required: true,
    default: () => [],
  },
  fileUploadProgress: {
    type: Object,
    required: true,
    default: () => ({}),
  },
  isUploading: {
    type: Boolean,
    default: false,
  },
});

// Helper methods
const getFileProgress = (fileName) => {
  return props.fileUploadProgress[fileName];
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
};
</script>

<style lang="scss" scoped>
.file-progress-container {
  border: 2px #e2e8f0;
  border-radius: 0.75rem;
}

.file-progress-item {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 0.75rem;
  transition: all 0.2s ease;

  &:last-child {
    margin-bottom: 0;
  }

  &.uploading {
    border-color: #e2e8f0;
    box-shadow: 0 0 0 3px rgba(246, 112, 199, 0.1);
  }

  &.completed {
    border-color: #c51f82;
  }

  &.error {
    border-color: #ef4444;
    background: #fef2f2;
  }

  .file-info {
    .file-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.25rem;

      .file-name {
        font-weight: 500;
        color: #374151;
        font-size: 0.875rem;
      }

      .file-status {
        display: flex;
        align-items: center;
        gap: 0.5rem;

        .status-icon {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: bold;

          &.completed {
            background-color: #c51f82;
            color: white;
          }

          &.error {
            background: #ef4444;
            color: white;
          }
        }
      }
    }

    .file-meta {
      .file-size {
        font-size: 0.75rem;
        color: #6b7280;
      }
    }
  }

  .progress-section {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-top: 0.75rem;

    .progress-bar-container {
      flex: 1;
      height: 6px;
      background-color: #e5e7eb;
      border-radius: 3px;
      overflow: hidden;

      .progress-bar {
        height: 100%;
        background-color: #dd2590;
        transition: width 0.3s ease;
        border-radius: 3px;
      }
    }

    .progress-percentage {
      font-size: 0.875rem;
      font-weight: 600;
      color: #dd2590;
      min-width: 40px;
      text-align: right;
    }
  }

  .progress-info {
    display: flex;
    justify-content: flex-start;
    margin-top: 0.5rem;

    .progress-text {
      font-size: 0.875rem;
      font-weight: 600;
      color: #dd2590;
    }

    .status-icon.completed {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background-color: #dd2590;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: bold;
    }
  }

  .error-message {
    color: #ef4444;
    font-size: 0.75rem;
    margin-top: 0.5rem;
    font-weight: 500;
  }
}

@media (max-width: 768px) {
  .file-progress-item {
    .file-info .file-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.5rem;
    }
  }
}
</style>

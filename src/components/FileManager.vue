<template>
  <div class="file-manager">
    <!-- Always show the drop zone -->
    <div class="drop-zone-section">
      <DropFiles
        :key="uploadKey"
        ref="dropFiles"
        @files-changed="handleNewFiles"
        :existing-files="filesToUpload"
        :show-previews="false"
      />
    </div>

    <!-- Show file list when files are present -->
    <div v-if="filesToUpload.length > 0" class="files-section">
      <div class="files-header">
        <h4>Files to upload ({{ filesToUpload.length }})</h4>
        <div class="files-actions">
          <BaseButton
            variant="tertiary"
            size="small"
            @click="clearAllFiles"
            :disabled="isUploading"
          >
            Clear All
          </BaseButton>
        </div>
      </div>

      <div class="files-list">
        <div
          v-for="(file, index) in filesToUpload"
          :key="`${file.name}-${index}`"
          class="file-item"
          :class="{
            uploading:
              isUploading &&
              fileUploadProgress[file.name]?.status === 'uploading',
            completed: fileUploadProgress[file.name]?.status === 'completed',
            error: fileUploadProgress[file.name]?.status === 'error',
          }"
        >
          <div class="file-info">
            <div class="file-icon">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2Z"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <polyline
                  points="14,2 14,8 20,8"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <div class="file-details">
              <div class="file-name" :title="file.name">{{ file.name }}</div>
            </div>
          </div>

          <!-- Simple file size display when not uploading -->
          <div v-if="!isUploading" class="file-size-display">
            {{ formatFileSize(file.size) }}
          </div>

          <!-- Remove button (always shown when not uploading) -->
          <div class="file-actions">
            <BaseButton
              v-if="!isUploading"
              variant="ghost"
              size="small"
              @click="removeFile(index)"
              class="remove-btn"
              :aria-label="`Remove ${file.name}`"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M18 6L6 18M6 6L18 18"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </BaseButton>
          </div>
        </div>
      </div>

      <!-- Upload summary -->
      <div v-if="filesToUpload.length > 0" class="upload-summary">
        <div class="summary-item">
          <span class="label">Total files:</span>
          <span class="value">{{ filesToUpload.length }}</span>
        </div>
        <div class="summary-item">
          <span class="label">Total size:</span>
          <span class="value">{{ formatFileSize(totalSize) }}</span>
        </div>
        <div v-if="isUploading" class="summary-item">
          <span class="label">Overall progress:</span>
          <span class="value">{{ overallProgress }}%</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import DropFiles from "@/components/DropFiles.vue";
import BaseButton from "@/components/BaseButton.vue";

// Props
const props = defineProps({
  filesToUpload: {
    type: Array,
    default: () => [],
  },
  isUploading: {
    type: Boolean,
    default: false,
  },
  fileUploadProgress: {
    type: Object,
    default: () => ({}),
  },
});

// Emits
const emit = defineEmits(["files-changed", "file-retry"]);

// Refs
const uploadKey = ref(0);
const dropFiles = ref(null);

// Computed
const totalSize = computed(() => {
  return props.filesToUpload.reduce(
    (total, file) => total + (file.size || 0),
    0
  );
});

// Methods
const handleNewFiles = (newFiles) => {
  // Merge with existing files, avoiding duplicates
  const existingNames = new Set(props.filesToUpload.map((f) => f.name));
  const uniqueNewFiles = newFiles.filter(
    (file) => !existingNames.has(file.name)
  );

  if (uniqueNewFiles.length > 0) {
    const updatedFiles = [...props.filesToUpload, ...uniqueNewFiles];
    emit("files-changed", updatedFiles);
  }
};

const removeFile = (index) => {
  const updatedFiles = [...props.filesToUpload];
  updatedFiles.splice(index, 1);
  emit("files-changed", updatedFiles);
};

const clearAllFiles = () => {
  emit("files-changed", []);
  // Reset the drop files component
  uploadKey.value += 1;
};

// Helper method to format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
};
</script>

<style lang="scss" scoped>
.file-manager {
  .drop-zone-section {
    margin-bottom: 1.5rem;
  }

  .files-section {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 0.75rem;
    overflow: hidden;
  }

  .files-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.25rem;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;

    h4 {
      margin: 0;
      font-size: 0.875rem;
      font-weight: 600;
      color: #374151;
    }

    .files-actions {
      display: flex;
      gap: 0.5rem;
    }
  }

  .files-list {
    max-height: 400px;
    overflow-y: auto;
  }

  .file-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1.25rem;
    background: #ffffff;
    border-bottom: 1px solid #f1f5f9;
    transition: all 0.2s ease;

    &:last-child {
      border-bottom: none;
    }

    .file-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex: 1;
      min-width: 0; // Allow text truncation
    }

    .file-icon {
      flex-shrink: 0;
      color: #6b7280;
    }

    .file-details {
      flex: 1;
      min-width: 0;

      .file-name {
        font-size: 0.875rem;
        font-weight: 500;
        color: #374151;
        truncate: ellipsis;
        white-space: nowrap;
        overflow: hidden;
      }

      .file-size {
        font-size: 0.75rem;
        color: #6b7280;
      }
    }

    .file-size-display {
      font-size: 0.75rem;
      color: #6b7280;
      flex-shrink: 0;
    }

    .file-actions {
      flex-shrink: 0;
      margin-left: 0.5rem;

      .remove-btn {
        padding: 0.25rem;
        color: #6b7280;

        &:hover {
          color: #dc2626;
          background: #fef2f2;
        }
      }

      .retry-btn {
        font-size: 0.75rem;
      }
    }
  }

  .upload-summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 1.25rem;
    background: #f1f5f9;
    border-top: 1px solid #e2e8f0;
    font-size: 0.75rem;

    .summary-item {
      display: flex;
      gap: 0.25rem;

      .label {
        color: #6b7280;
      }

      .value {
        font-weight: 500;
        color: #374151;
      }
    }

    @media (max-width: 640px) {
      flex-direction: column;
      gap: 0.5rem;
      align-items: stretch;

      .summary-item {
        justify-content: space-between;
      }
    }
  }
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .file-manager {
    .file-item {
      flex-wrap: wrap;
      gap: 0.5rem;

      .file-info {
        flex: 1 1 100%;
      }

      .file-size-display,
      .file-actions {
        flex-shrink: 0;
      }
    }

    .files-header {
      flex-direction: column;
      gap: 0.75rem;
      align-items: stretch;
    }
  }
}
</style>

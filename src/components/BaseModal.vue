<script setup>
import { computed, nextTick, ref, watch, onUnmounted } from "vue";

import BaseButton from "@/components/BaseButton.vue";

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: "",
  },
  showCloseButton: {
    type: Boolean,
    default: true,
  },
  closeOnBackdrop: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(["close"]);

const modal = ref(null);

const titleId = computed(
  () => `modal-title-${Math.random().toString(36).substr(2, 9)}`
);

const handleBackdropClick = () => {
  if (props.closeOnBackdrop) {
    emit("close");
  }
};

// Handle ESC key and focus management
watch(
  () => props.show,
  async (newValue) => {
    if (newValue) {
      await nextTick();
      modal.value?.focus();
      document.addEventListener("keydown", handleEscKey);
    } else {
      document.removeEventListener("keydown", handleEscKey);
    }
  }
);

const handleEscKey = (event) => {
  if (event.key === "Escape") {
    emit("close");
  }
};

// Cleanup on unmount
onUnmounted(() => {
  document.removeEventListener("keydown", handleEscKey);
});
</script>

<template>
  <div
    v-if="show"
    class="modal-backdrop"
    @click="handleBackdropClick"
    role="dialog"
    :aria-modal="true"
    :aria-labelledby="titleId"
    tabindex="0"
    ref="modal"
  >
    <div class="modal-content" @click.stop>
      <BaseButton
        v-if="showCloseButton"
        class="modal-close-button"
        variant="tertiary"
        size="small"
        aria-label="Close"
        @click="$emit('close')"
      >
        ×
      </BaseButton>

      <div v-if="$slots.header || title" class="modal-header">
        <h2 v-if="title" :id="titleId" class="modal-title">{{ title }}</h2>
        <slot name="header" />
      </div>

      <div class="modal-body">
        <slot />
      </div>

      <div v-if="$slots.footer" class="modal-footer">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  position: relative;
  background: #fff;
  border-radius: 0.5rem;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  padding: 1rem;
}

.modal-close-button {
  position: absolute;
  top: 1rem;
  right: 1rem;
  font-size: 1.5rem;
  line-height: 1;
  z-index: 10;
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.25rem;

  &:hover {
    color: #ef4444;
    background-color: #f3f4f6;
  }
}

.modal-header {
  padding: 1.5rem 1.5rem 0;
  border-bottom: 1px solid #e5e7eb;
}

.modal-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
}

.modal-body {
  flex: 1;
  text-align: center;
}
</style>

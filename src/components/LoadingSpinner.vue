<script setup>
import { computed } from "vue";

const props = defineProps({
  size: {
    type: String,
    default: "medium",
    validator: (value) => ["small", "medium", "large"].includes(value),
  },
  message: {
    type: String,
    default: "",
  },
  ariaLabel: {
    type: String,
    default: "Loading...",
  },
});

const sizeClass = computed(() => `loading-spinner--${props.size}`);
</script>

<template>
  <div
    class="loading-spinner"
    :class="sizeClass"
    role="status"
    :aria-label="ariaLabel"
  >
    <div class="spinner"></div>
    <p v-if="message" class="loading-message">{{ message }}</p>
  </div>
</template>

<style lang="scss" scoped>
.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  &--small .spinner {
    width: 30px;
    height: 30px;
    border-width: 3px;
  }

  &--medium .spinner {
    width: 60px;
    height: 60px;
    border-width: 6px;
  }

  &--large .spinner {
    width: 80px;
    height: 80px;
    border-width: 8px;
  }
}

.spinner {
  border: 6px solid #f3f3f3;
  border-top: 6px solid #fe118e;
  border-radius: 50%;
  animation: spin 2s linear infinite;
}

.loading-message {
  margin-top: 1rem;
  font-size: 1rem;
  color: #6b7280;
  text-align: center;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

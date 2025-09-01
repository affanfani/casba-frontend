<template>
  <span :class="badgeClasses">
    <span v-if="showDot" class="dot">●</span>
    {{ displayText }}
  </span>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  status: {
    type: String,
    required: true,
    validator: (value) => ["successful", "inProgress", "fail"].includes(value),
  },
  size: {
    type: String,
    default: "medium",
    validator: (value) => ["small", "medium", "large"].includes(value),
  },
});

const badgeClasses = computed(() => {
  const baseClasses = "status-badge";
  const statusClass = {
    successful: "completed",
    inProgress: "processing",
    fail: "failed",
  }[props.status];

  const sizeClass = `size-${props.size}`;

  return `${baseClasses} ${statusClass} ${sizeClass}`;
});

const displayText = computed(() => {
  const textMap = {
    successful: "Completed",
    inProgress: "Processing",
    fail: "Failed",
  };
  return textMap[props.status] || props.status;
});

const showDot = computed(() => {
  return ["successful", "fail"].includes(props.status);
});
</script>

<style lang="scss" scoped>
.status-badge {
  font-weight: 500;
  white-space: nowrap;
  border-radius: 1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;

  .dot {
    line-height: 1;
  }

  // Status variants
  &.completed {
    background: #ecfdf3;
    color: #027a48;
  }

  &.processing {
    background: #fefce8;
    color: #b9630c;
  }

  &.failed {
    background: #fef3f2;
    color: #dc2626;
  }

  // Size variants
  &.size-small {
    font-size: 0.75rem;
    padding: 0.2rem 0.6rem;
  }

  &.size-medium {
    font-size: 0.8125rem;
    padding: 0.3rem 0.8rem;
  }

  &.size-large {
    font-size: 0.875rem;
    padding: 0.4rem 1rem;
  }
}
</style>

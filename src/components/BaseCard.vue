<script setup>
import { computed } from "vue";

const props = defineProps({
  variant: {
    type: String,
    default: "default",
    validator: (value) => ["default"].includes(value),
  },
});

const cardClasses = computed(() => ["card", `card--${props.variant}`]);
</script>

<template>
  <div :class="cardClasses">
    <div v-if="$slots.header" class="card__header">
      <slot name="header" />
    </div>

    <div class="card__content">
      <slot />
    </div>

    <div v-if="$slots.footer" class="card__footer">
      <slot name="footer" />
    </div>
  </div>
</template>
<style lang="scss" scoped>
.card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: stretch;
  background: #ffffff;
  border-radius: 0.75rem;
  box-shadow: 0 0 5px hsl(0deg 0% 67.87%);
  height: 100%;
  padding: 2rem;
}

.card__content {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}
</style>

<script setup>
import BaseCard from "./BaseCard.vue";

defineProps({
  show: {
    type: Boolean,
    default: true,
  },
});

defineEmits(["close"]);
</script>

<template>
  <BaseCard v-if="show" variant="outlined" padding="medium" class="info-card">
    <div class="info-card__header"></div>
    <div class="info-card__content">
      <slot />
    </div>
  </BaseCard>
</template>

<style scoped>
.info-card {
  margin-bottom: 1.25rem;

  box-shadow: none;
}

.info-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-card__content {
  font-family: Inter;
  font-weight: 400;
  font-size: 0.85rem;
  line-height: 1.125rem;
  letter-spacing: 0%;
  color: #667085;
}
</style>

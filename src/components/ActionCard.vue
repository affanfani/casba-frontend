<script setup>
import { computed } from "vue";
import BaseCard from "./BaseCard.vue";
import BaseButton from "./BaseButton.vue";

const props = defineProps({
  title: String,
  imageSrc: String,
  description: String,
  buttonText: String,
  buttonVariant: {
    type: String,
    default: "primary",
  },
  variant: {
    type: String,
    default: "default",
  },
  hoverable: {
    type: Boolean,
    default: true,
  },
  layout: {
    type: String,
    default: "vertical",
    validator: (value) => ["vertical", "horizontal"].includes(value),
  },
  imageAlt: {
    type: String,
    default: "",
  },
});

defineEmits(["action"]);

const actionCardClasses = computed(() => [
  "action-card",
  `action-card--${props.layout}`,
]);
</script>

<template>
  <BaseCard
    :variant="variant"
    :hoverable="hoverable"
    :class="actionCardClasses"
  >
    <div class="action-card__content">
      <div class="action-card__image-frame">
        <img
          v-if="imageSrc"
          :src="imageSrc"
          :alt="imageAlt"
          class="action-card__image"
        />
      </div>

      <div class="action-card__text">
        <h2 v-if="title" class="action-card__title">{{ title }}</h2>
        <p v-if="description" class="action-card__description">
          {{ description }}
        </p>
        <slot />

        <div v-if="buttonText || $slots.action" class="action-card__action">
          <slot name="action">
            <BaseButton :variant="buttonVariant" @click="$emit('action')">
              {{ buttonText }}
            </BaseButton>
          </slot>
        </div>
      </div>
    </div>
  </BaseCard>
</template>
<style lang="scss" scoped>
.action-card {
  width: 100%;
  max-width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
}

.action-card__content {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  flex: 1 1 auto;
  height: 100%;
}

.action-card__image-frame {
  background: #f9fafb;
  border-radius: 0.375rem;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-height: 10rem;
}

.action-card__image {
  width: 13.75rem;
  max-width: 100%;
  height: auto;
  object-fit: contain;
  border-radius: 0.5rem;
  padding: 2.5rem 0.625rem;
}

.action-card__text {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1 1 auto;
  text-align: center;
}

.action-card__title {
  font-weight: 500;
  font-size: 1.25rem;
  color: #101828;
  line-height: 1.875rem;
}

.action-card__description {
  font-weight: 400;
  font-size: 1rem;
  line-height: 1.5rem;
  color: #667085;
  padding-bottom: 1rem;
}

.action-card__action {
  display: flex;
  justify-content: center;
  width: 100%;
  margin-top: auto;
}
</style>

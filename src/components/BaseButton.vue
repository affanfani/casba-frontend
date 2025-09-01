<script setup>
import { computed } from "vue";
import { RouterLink } from "vue-router";

const props = defineProps({
  variant: {
    type: String,
    default: "primary",
    validator: (v) => ["primary", "secondary", "tertiary"].includes(v),
  },
  size: {
    type: String,
    default: "medium",
    validator: (v) => ["small", "medium", "large"].includes(v),
  },
  disabled: { type: Boolean, default: false },
  fullWidth: { type: Boolean, default: false },

  // New (optional) navigation props
  to: { type: [String, Object], default: null }, // Vue Router location
  href: { type: String, default: null }, // regular link
  type: { type: String, default: "button" }, // for <button>
  target: { type: String, default: null }, // for <a>
  rel: { type: String, default: null }, // for <a>
});

const emit = defineEmits(["click"]);

const buttonClasses = computed(() => [
  "button",
  `button--${props.variant}`,
  `button--${props.size}`,
  {
    "button--disabled": props.disabled,
    "button--full-width": props.fullWidth,
  },
]);

// Choose which underlying tag to render
const isRouterLink = computed(() => !!props.to && !props.disabled);
const isAnchor = computed(() => !!props.href && !props.disabled);
const tag = computed(() =>
  isRouterLink.value ? RouterLink : isAnchor.value ? "a" : "button"
);

const onClick = (e) => {
  if (props.disabled) {
    e.preventDefault();
    e.stopPropagation();
    return;
  }
  emit("click", e);
};
</script>

<template>
  <component
    :is="tag"
    :class="buttonClasses"
    :to="isRouterLink ? to : undefined"
    :href="isAnchor ? href : undefined"
    :target="isAnchor ? target : undefined"
    :rel="
      isAnchor && target === '_blank'
        ? rel || 'noopener noreferrer'
        : rel || undefined
    "
    :type="!isRouterLink && !isAnchor ? type : undefined"
    :disabled="!isRouterLink && !isAnchor ? disabled : undefined"
    :aria-disabled="isRouterLink || isAnchor ? String(disabled) : undefined"
    @click="onClick"
  >
    <slot />
  </component>
</template>

<style lang="scss" scoped>
.button {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  text-decoration: none;
  font-family: inherit;

  &--primary {
    background: #dd2590;
    color: #fff;
    border: 1px solid #dd2590;
    box-shadow: 0px 1px 2px 0px #1018280d;

    &:hover {
      background: #c51f82;
    }
  }

  &--secondary {
    background-color: transparent;
    color: #344054;
    border: 1px solid #d0d5dd;

    &:hover {
      background: #9ca3af;
    }
  }

  &--tertiary {
    background: #ffffff;
    color: #dd2590;
    border: none;

    &:hover {
      color: #c51f82;
    }
  }

  &--small {
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
  }
  &--medium {
    padding: 0.75rem 1.5rem;
    font-size: 1rem;
    line-height: 1.5rem;
    font-weight: 500;
  }
  &--large {
    padding: 1rem 2rem;
    font-size: 1.125rem;
  }

  &--disabled {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }

  &--full-width {
    width: 100%;
  }
}
</style>

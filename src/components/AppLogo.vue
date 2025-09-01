<script setup>
import { computed } from "vue";
import { RouterLink } from "vue-router";

const props = defineProps({
  src: {
    type: String,
    required: true,
  },
  alt: {
    type: String,
    default: "Logo",
  },
  to: {
    type: [String, Object],
    default: "/",
  },
  size: {
    type: String,
    default: "medium",
    validator: (value) => ["small", "medium", "large"].includes(value),
  },
  position: {
    type: String,
    default: "center",
    validator: (value) => ["left", "center", "right"].includes(value),
  },
});

const logoClasses = computed(() => [
  "logo-wrapper",
  `logo-wrapper--${props.position}`,
]);

const linkClasses = computed(() => ["logo-link"]);

const imageClasses = computed(() => ["logo", `logo--${props.size}`]);
</script>

<template>
  <div :class="logoClasses">
    <RouterLink :to="to" :class="linkClasses">
      <img :src="src" :alt="alt" :class="imageClasses" />
    </RouterLink>
  </div>
</template>

<style lang="scss" scoped>
.logo-wrapper {
  display: flex;
  padding: 0.5rem;
  background: radial-gradient(
    rgba(255, 255, 255, 255) 0%,
    rgba(255, 255, 255, 0) 75%
  );

  &--left {
    justify-content: flex-start;
  }

  &--center {
    justify-content: center;
  }

  &--right {
    justify-content: flex-end;
  }
}

.logo-link {
  display: inline-block;
  text-decoration: none;
}

.logo {
  display: block;
  margin: 0;
}

.logo {
  display: block;
  transition: opacity 0.2s ease-in-out;

  &:hover {
    opacity: 0.8;
  }

  &--small {
    max-height: 2.4rem;
    width: auto;
  }

  &--medium {
    max-height: 3.75rem;
    width: auto;
  }

  &--large {
    max-height: 5rem;
    width: auto;
  }
}
</style>

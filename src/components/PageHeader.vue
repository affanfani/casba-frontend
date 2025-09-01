<script setup>
import PageTitle from "@/components/PageTitle.vue";
import BaseButton from "@/components/BaseButton.vue";
import AppLogo from "../components/AppLogo.vue";
import logoImage from "@/assets/logos/ceregram/ceregram.png";
import { useRouter } from "vue-router";

const router = useRouter();

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  actionLink: {
    type: Object,
    default: null,
    validator: (value) => {
      if (!value) return true;
      return value.text && (value.to || value.href || value.click);
    },
  },
  actionVariant: {
    type: String,
    default: "primary",
  },
  actionClass: {
    type: String,
    default: "page-header-action",
  },
});

const handleActionClick = (event) => {
  if (props.actionLink?.click) {
    // Handle special case for router back navigation
    if (props.actionLink.click === "back") {
      router.back();
    } else if (typeof props.actionLink.click === "function") {
      props.actionLink.click(event);
    }
  }
};
</script>

<template>
  <section class="page-header-container">
    <div class="ceregram-logo">
      <AppLogo :src="logoImage" alt="Vistim Labs Ceregram" size="medium" position="center" />
    </div>
    <div class="page-header">
      <PageTitle>{{ title }}</PageTitle>
      <BaseButton
        v-if="actionLink"
        :variant="actionVariant"
        :to="actionLink.to"
        :href="actionLink.href"
        :class="actionClass"
        @click="handleActionClick"
      >
        {{ actionLink.text }}
      </BaseButton>
    </div>
  </section>
</template>

<style scoped>
.page-header-container {
  display: flex;
  flex-direction: column;
  padding-top: 1rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
}

.page-header-action {
  width: fit-content;
}
</style>

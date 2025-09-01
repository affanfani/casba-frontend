<script setup>
import { computed } from "vue";
import BaseButton from "./BaseButton.vue";
import SettingsIcon from "@/components/icons/SettingsIcon.vue";
import LogoutIcon from "@/components/icons/LogoutIcon.vue";

const props = defineProps({
  username: {
    type: String,
    default: "",
  },
  organization: {
    type: String,
    default: "",
  },
  loginId: {
    type: String,
    default: "Undefined",
  },
  expanded: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["account-info", "sign-out"]);

// Computed properties for display values
const displayName = computed(() => props.username || "");
const displayLoginId = computed(() => props.loginId || "Undefined");
const isExpanded = computed(() => props.expanded);

// Event handlers
const onAccountInfo = () => {
  emit("account-info");
};

const onSignOut = () => {
  emit("sign-out");
};
</script>

<template>
  <div class="user-menu" :class="{ 'user-menu--expanded': isExpanded }">
    <!-- User Info Display -->
    <div class="user-info">
      <div>
        <span class="user-info_name">{{ displayName }}</span>
      </div>
      <div>
        <p class="user-info_login">{{ displayLoginId }}</p>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="user-actions">
      <BaseButton
        variant="tertiary"
        size="small"
        @click="onAccountInfo"
        class="user-actions_button"
      >
        <SettingsIcon :size="18" color="#667085" />
      </BaseButton>
      <BaseButton
        variant="tertiary"
        size="small"
        @click="onSignOut"
        class="user-actions_button"
      >
        <LogoutIcon :size="18" color="#667085" />
      </BaseButton>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.user-menu {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1rem;
  font-size: 0.875rem;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  flex-wrap: wrap;

  &_name {
    font-weight: 500;
    font-size: 0.875rem;
    line-height: 1.25rem;
    padding: 1rem 0;
    color: #101828;
  }

  &_login {
    font-weight: 400;
    margin: 0;
    color: #667085;
    font-size: 0.8rem;
    font-size: 0.875rem;
  }

  &_separator {
    color: #d1d5db;
    font-weight: 300;
  }

  @media (max-width: 768px) {
    justify-content: center;
    text-align: center;
  }
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &_button {
    padding: 0.25rem 0.5rem;
    border: none;
    font-weight: normal;
  }
}
</style>

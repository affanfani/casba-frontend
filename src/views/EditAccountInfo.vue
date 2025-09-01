<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import {
  getCurrentUser,
  updatePassword,
  updateUserAttributes,
  fetchUserAttributes,
} from "aws-amplify/auth";

import PageHeader from "../components/PageHeader.vue";
import BaseButton from "../components/BaseButton.vue";
import BaseCard from "../components/BaseCard.vue";
import LoadingSpinner from "../components/LoadingSpinner.vue";
import FormField from "../components/FormField.vue";
import PasswordField from "../components/PasswordField.vue";
import UserIDComponent from "../components/UserIDComponent.vue";

const router = useRouter();

const user = ref(null);
const isLoading = ref(false);
const nameLoading = ref(false);
const passwordLoading = ref(false);
const preferredUsername = ref("");
const currentPassword = ref("");
const newPassword = ref("");
const confirmPassword = ref("");

const usernameMessage = ref("");
const usernameMessageType = ref("");

const passwordMessage = ref("");
const passwordMessageType = ref("");

/* const session = ref({ version: "1.0" }); */

onMounted(async () => {
  isLoading.value = true;
  try {
    user.value = await getCurrentUser();
    const attrs = await fetchUserAttributes();
    preferredUsername.value = attrs.name || "";
  } catch (err) {
    console.error("Error during setup:", err);
    usernameMessage.value = "Failed to load user info.";
    usernameMessageType.value = "error";
  } finally {
    isLoading.value = false;
  }
});

const updateProfile = async () => {
  nameLoading.value = true;
  usernameMessage.value = "";
  usernameMessageType.value = "";

  if (!user.value) {
    usernameMessage.value = "User not loaded.";
    usernameMessageType.value = "error";
    nameLoading.value = false;
    return;
  }

  if (!preferredUsername.value.trim()) {
    usernameMessage.value = "name is required.";
    usernameMessageType.value = "error";
    nameLoading.value = false;
    return;
  }

  try {
    await updateUserAttributes({
      userAttributes: {
        name: preferredUsername.value.trim(),
      },
    });

    usernameMessage.value = "The name was changed successfully.";
    usernameMessageType.value = "success";
  } catch (err) {
    console.error("Update name error:", err);
    usernameMessage.value = "Failed to update name. Please try again.";
    usernameMessageType.value = "error";
  } finally {
    nameLoading.value = false;
    router.back();
  }
};

const changePassword = async () => {
  passwordLoading.value = true;
  passwordMessage.value = "";
  passwordMessageType.value = "";

  if (!currentPassword.value || !newPassword.value || !confirmPassword.value) {
    passwordMessage.value = "All password fields are required.";
    passwordMessageType.value = "error";
    passwordLoading.value = false;
    return;
  }

  if (newPassword.value !== confirmPassword.value) {
    passwordMessage.value = "Passwords do not match.";
    passwordMessageType.value = "error";
    passwordLoading.value = false;
    return;
  }

  try {
    await updatePassword({
      user: user.value,
      oldPassword: currentPassword.value,
      newPassword: newPassword.value,
    });

    passwordMessage.value = "The password was changed successfully.";
    passwordMessageType.value = "success";

    // Reset form
    currentPassword.value = "";
    newPassword.value = "";
    confirmPassword.value = "";
  } catch (err) {
    console.error("Password update error:", err);
    passwordMessage.value = err.message || "Failed to update password.";
    passwordMessageType.value = "error";
  } finally {
    passwordLoading.value = false;
    router.back(-1);
  }
};
</script>

<template>
  <div class="wrapper" id="account-info-page">
    <main class="container">
      <PageHeader
        title="Update Account Information"
        :action-link="{
          text: 'Back',
          click: 'back',
        }"
      />

      <BaseCard class="account-card">
        <div class="inner-container">
          <!-- Loading State -->
          <div v-if="isLoading" class="loading-wrapper">
            <LoadingSpinner
              size="medium"
              message="Loading account information..."
              aria-label="Loading user account details"
            />
          </div>

          <!-- Account Form -->
          <div v-else class="account-form">
            <div class="form-section">
              <FormField
                id="name-field"
                label="Name"
                v-model="preferredUsername"
                :required="true"
                :disabled="nameLoading"
                placeholder="Enter your full name"
              />

              <div
                v-if="usernameMessage"
                :class="['message', usernameMessageType]"
              >
                {{ usernameMessage }}
              </div>

              <BaseButton
                :disabled="nameLoading"
                class="button"
                @click="updateProfile"
              >
                Change Name
              </BaseButton>
            </div>
            <div class="border" />
            <div class="form-section">
              <PasswordField
                id="current-password-field"
                label="Current Password"
                v-model="currentPassword"
                :required="true"
                :disabled="passwordLoading"
                placeholder="Enter your current password"
              />

              <PasswordField
                id="new-password-field"
                label="New Password"
                v-model="newPassword"
                :required="true"
                :disabled="passwordLoading"
                placeholder="Enter your new password"
              />

              <PasswordField
                id="confirm-password-field"
                label="Confirm New Password"
                v-model="confirmPassword"
                :required="true"
                :disabled="passwordLoading"
                placeholder="Confirm your new password"
              />

              <div
                v-if="passwordMessage"
                :class="['message', passwordMessageType]"
              >
                {{ passwordMessage }}
              </div>
              <div class="btn-div">
                <BaseButton
                  :disabled="passwordLoading"
                  class="button"
                  @click="changePassword"
                >
                  Change Password
                </BaseButton>
              </div>
            </div>
          </div>
        </div>
      </BaseCard>
    </main>
    <UserIDComponent />
  </div>
</template>

<style lang="scss" scoped>
#account-info-page {
  display: flex;
  flex-direction: column;
  background-color: #f8f9fa;
  min-height: 100vh;
}

.container {
  max-width: 40rem;
  margin: 2rem auto;
  padding: 2rem 1.25rem;
}

.account-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  gap: 1rem;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 12.5rem;
}

.account-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.border {
  border-bottom: 1px solid #e4e7ec;
}
</style>

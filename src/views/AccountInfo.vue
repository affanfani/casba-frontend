<script setup>
import { ref, onMounted } from "vue";
import { fetchUserAttributes } from "aws-amplify/auth";
import { useRouter } from "vue-router";
import PageHeader from "../components/PageHeader.vue";
import BaseButton from "../components/BaseButton.vue";
import BaseCard from "../components/BaseCard.vue";
import LoadingSpinner from "../components/LoadingSpinner.vue";
import FormField from "../components/FormField.vue";
import UserIDComponent from "../components/UserIDComponent.vue";

const router = useRouter();

const username = ref("Guest");
const isLoading = ref(false);
const organization = ref("Unknown Organization");
const email = ref("");
const userId = ref("");
/* const session = ref({ version: "1.0" }); */
const email_verified = ref("");

onMounted(async () => {
  try {
    isLoading.value = true;
    const attrs = await fetchUserAttributes();
    username.value = attrs.name || "Guest";
    organization.value = attrs["custom:organization"] || "Unknown Organization";
    email.value = attrs.email || "No Email";
    userId.value = attrs.sub || "No ID";
    email_verified.value = attrs.email_verified;
  } catch (err) {
    console.error("Error fetching user info:", err);
  } finally {
    isLoading.value = false;
  }
});

const editAccount = () => {
  router.push("/account/info/edit");
};
</script>

<template>
  <div class="wrapper" id="account-info-page">
    <main class="container">
      <PageHeader
        title="Account Information"
        :action-link="{
          text: 'Return Home',
          to: { name: 'View-Reports' },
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
            <FormField
              id="name-field"
              label="Name"
              v-model="username"
              :required="true"
              :disabled="true"
            />

            <FormField
              id="organization-field"
              label="Organization"
              v-model="organization"
              :required="true"
              :disabled="true"
            />

            <FormField
              id="email-field"
              label="Email"
              v-model="email"
              type="email"
              :required="true"
              :disabled="true"
            />
          </div>
        </div>

        <template #footer>
          <BaseButton
            v-if="!isLoading"
            variant="primary"
            size="full"
            @click="editAccount"
          >
            Edit
          </BaseButton>
        </template>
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
  border-bottom: 1px solid #e4e7ec;
}
</style>

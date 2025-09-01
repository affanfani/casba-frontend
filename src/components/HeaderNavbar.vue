<script setup>
import { useAuthenticator } from "@aws-amplify/ui-vue";
import { signOut as amplifySignOut } from "aws-amplify/auth";
import { useRouter } from "vue-router";
import { ref, onMounted } from "vue";
import { Amplify } from "aws-amplify";
import awsconfig from "../aws-exports";
import { fetchUserAttributes } from "aws-amplify/auth";
import UserMenu from "./UserMenu.vue";
import AppLogo from "../components/AppLogo.vue";
import logoImage from "@/assets/logos/vistim/vistim_1000w.png";

// Configure Amplify
Amplify.configure(awsconfig);

const auth = useAuthenticator();
const router = useRouter();

// Reactive variables for user attributes
const preferredUsername = ref("");
const organization = ref("");

// Function to fetch user attributes
onMounted(async () => {
  try {
    const userAttributes = await fetchUserAttributes();
    preferredUsername.value = userAttributes?.name || "Unknown User";
    organization.value = userAttributes["custom:organization"] || "";
  } catch (error) {
    console.error("Error fetching user attributes:", error);
  }
});

// Manage Signout
const signOut = async () => {
  try {
    await amplifySignOut();
    localStorage.removeItem("loginTimestamp");
    router.push("/login");
  } catch (error) {
    console.error("Error signing out:", error);
  }
};

// Navigate to account information page
const goToAccountInfo = () => {
  router.push("/account/info");
};
</script>

<template>
  <nav class="header-navbar">
    <div class="navbar-content">
      <AppLogo :src="logoImage" alt="Vistim Labs" size="small" position="center" />

      <div class="user-menu-container">
        <UserMenu
          :username="preferredUsername"
          :organization="organization"
          :login-id="auth.user?.signInDetails?.loginId || 'Undefined'"
          @account-info="goToAccountInfo"
          @sign-out="signOut"
        />
      </div>
    </div>
  </nav>
</template>

<style lang="scss" scoped>
.header-navbar {
  position: fixed;
  top: 0;
  z-index: 100;
  padding: 0 7rem;
  border-bottom: 1px solid #e4e7ec;
  background: #fff;
  box-sizing: border-box;
  margin: 0;
  width: 100vw;
  left: 0;
  @media (max-width: 768px) {
    padding: 1rem;
  }
}
.navbar-content {
  height: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 5px;
}

.logo {
  display: block;
  margin: 0;
}
.logo-wrapper {
  padding: 0.5rem;
}

.company-title {
  font-weight: 500;
  font-size: 1rem;
  line-height: 1.5rem;
  padding: 1rem 0;
  color: #667085;
}

.divider {
  background-color: #e4e7ec;
  height: 2.4rem;
  width: 1px;
}

.logo-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1.25rem;
  text-decoration: none;
}
</style>

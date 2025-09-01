<!-- If I am signed out, it routes me to home at login -->

<script setup>
import { Authenticator, useAuthenticator } from "@aws-amplify/ui-vue";
import { ref, watch } from "vue";
import { useRouter } from "vue-router";
/* import { Auth } from "aws-amplify";
import { getCurrentUser } from "aws-amplify/auth"; */

import {
  getCurrentUser,
  setUpTOTP,
  verifyTOTPSetup,
  updateMFAPreference,
} from "aws-amplify/auth";
import QRCode from "qrcode";
import BaseButton from "@/components/BaseButton.vue";
import FormField from "@/components/FormField.vue";
import AppLogo from "../components/AppLogo.vue";
import logoImage from "@/assets/logos/ceregram/ceregram.png";
import VistimLogo from "@/assets/logos/vistim/vistim_1000w.png";

const auth = useAuthenticator();
const router = useRouter();

const qrCodeUrl = ref("");
const code = ref("");
const isTOTPRequired = ref(false);

// Watch for the authentication status
watch(
  () => auth.authStatus,
  (newStatus) => {
    if (newStatus === "authenticated") {
      localStorage.setItem("loginTimestamp", Date.now().toString());
      router.push("/");
    }
  }
);

// Watch for route change (to detect if MFA is required)
watch(
  () => auth.route,
  async (route) => {
    if (route === "confirmSignIn") {
      await setupTOTP();
    }
  }
);

// Function to initiate TOTP setup (generate the QR code)
const setupTOTP = async () => {
  try {
    const user = await getCurrentUser();
    // v5 modular API: no Auth namespace
    const secretCode = await setUpTOTP(); // uses the current signed-in user
    const issuer = encodeURIComponent("TOTA");
    const username = encodeURIComponent(user.username);
    const otpAuthUrl = `otpauth://totp/${issuer}:${username}?secret=${secretCode}&issuer=${issuer}`;

    qrCodeUrl.value = await QRCode.toDataURL(otpAuthUrl);
    isTOTPRequired.value = true;
  } catch (error) {
    console.log();
  }
};

// Function to verify the TOTP code entered by the user
const verifyTOTP = async () => {
  try {
    await verifyTOTPSetup({ code: code.value });
    await updateMFAPreference({ totp: "PREFERRED" });
    router.push("/");
  } catch (error) {
    // console.warn('Error verifying TOTP:', error);
    alert("The code you entered is incorrect, please try again.");
  }
};
</script>

<template>
  <authenticator :hide-sign-up="true" variation="modal">
    <template v-slot="{ user, signOut }">
      <!-- If TOTP is required, show the QR code and code input -->
      <div v-if="isTOTPRequired">
        <h2>Scan the QR Code</h2>
        <img v-if="qrCodeUrl" :src="qrCodeUrl" alt="QR Code for TOTP" />
        <FormField
          id="totp-code"
          label="Authentication Code"
          type="text"
          v-model="code"
          placeholder="Enter the 6-digit code"
          required
        />
        <BaseButton variant="primary" @click="verifyTOTP"
          >Verify Code</BaseButton
        >
      </div>
      <!-- After successful login, show user info -->
      <div v-else>
        <h1>Hello {{ auth.user?.username }}!</h1>
        <p>User ID: {{ user.attributes?.sub }}</p>
        <p>Email: {{ user.attributes?.email }}</p>
        <BaseButton variant="primary" @click="signOut">Sign Out</BaseButton>
      </div>
    </template>

    <template v-slot:sign-in-header>
      <div class="sign-in-header">
        <div class="logo-container">
          <AppLogo
            :src="VistimLogo"
            alt="Vistim"
            size="small"
            position="center"
          />
          <span class="divider">|</span>
          <AppLogo
            :src="logoImage"
            alt="Vistim"
            size="small"
            position="center"
          />
        </div>
        <div>
          <h3 class="sign-in-header-text">Sign In</h3>
          <p class="enter-your-details">Please enter your details.</p>
        </div>
      </div>
    </template>
  </authenticator>
</template>
<style>
body {
  height: 100%;
  margin: 0;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    sans-serif;
}

[data-amplify-authenticator] {
  --amplify-components-authenticator-router-box-shadow: 0 0 16px
    var(--amplify-colors-overlay-10);
  --amplify-components-authenticator-router-border-width: 0;
  --amplify-components-authenticator-form-padding: var(--amplify-space-medium)
    var(--amplify-space-xl) var(--amplify-space-xl);
  --amplify-components-button-primary-background-color: #dd2590;
  --amplify-components-button-primary-hover-background-color: #c11574;
  --amplify-components-tabs-item-active-border-color: var(
    --amplify-colors-neutral-100
  );
  --amplify-components-tabs-item-color: var(--amplify-colors-neutral-80);
  --amplify-components-tabs-item-active-color: var(--amplify-colors-purple-100);
  --amplify-components-button-link-color: #c11574;
  --amplify-components-fieldcontrol-border-width: 1px;
  --amplify-components-fieldcontrol-border-style: solid;
  --amplify-components-fieldcontrol-border-color: #e1e5e9;
  --amplify-components-fieldcontrol-padding: 12px 16px;
  --amplify-components-fieldcontrol-font-size: 14px;
  --amplify-components-fieldcontrol-background-color: #ffffff !important;
  --amplify-components-fieldcontrol-focus-background-color: #ffffff !important;
  --amplify-components-fieldcontrol-hover-background-color: #ffffff !important;
  --amplify-components-fieldcontrol-active-background-color: #ffffff !important;
  --amplify-components-fieldcontrol-error-border-color: #d32f2f;
  --amplify-components-button-primary-color: #ffffff;
  --amplify-components-button-primary-border-radius: 8px;
  --amplify-components-button-primary-padding: 10px 18px;
  --amplify-components-button-primary-font-weight: 600;
  --amplify-components-button-primary-width: 360px;
  --amplify-components-button-primary-height: 44px;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    sans-serif;
}

[data-amplify-authenticator][data-variation="modal"] {
  background-color: #f9fafb;
}

[data-amplify-authenticator] [data-amplify-router] {
  background: white;
  border-radius: 12px;
  max-width: 400px;
  margin: 0 auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1), 0 20px 48px rgba(0, 0, 0, 0.1);
}

[data-amplify-authenticator] input,
[data-amplify-authenticator] input[type="email"],
[data-amplify-authenticator] input[type="password"],
[data-amplify-authenticator] input[type="text"],
[data-amplify-authenticator] form input,
[data-amplify-authenticator] [data-amplify-field-group-field-wrapper] input,
[data-amplify-authenticator] [data-amplify-fieldcontrol] input {
  border: 1px solid #e1e5e9 !important;
  padding: 12px 16px !important;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    sans-serif !important;
  font-weight: 400;
  font-size: 16px;
  line-height: 24px;
  letter-spacing: 0%;
  color: #667085;
  background-color: #ffffff !important;
  background: #ffffff !important;
  transition: border-color 0.2s ease, box-shadow 0.2s ease !important;
  width: 100% !important;
  box-sizing: border-box !important;
}

[data-amplify-authenticator] input:focus,
[data-amplify-authenticator] input:hover,
[data-amplify-authenticator] input:active,
[data-amplify-authenticator] input:selected,
[data-amplify-authenticator] input[type="email"]:focus,
[data-amplify-authenticator] input[type="email"]:hover,
[data-amplify-authenticator] input[type="email"]:active,
[data-amplify-authenticator] input[type="email"]:selected,
[data-amplify-authenticator] input[type="password"]:focus,
[data-amplify-authenticator] input[type="password"]:hover,
[data-amplify-authenticator] input[type="password"]:active,
[data-amplify-authenticator] input[type="password"]:selected,
[data-amplify-authenticator] input[type="text"]:focus,
[data-amplify-authenticator] input[type="text"]:hover,
[data-amplify-authenticator] input[type="text"]:active,
[data-amplify-authenticator] input[type="text"]:selected,
[data-amplify-authenticator] form input:focus,
[data-amplify-authenticator] form input:hover,
[data-amplify-authenticator] form input:active,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  input:focus,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  input:hover,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  input:active,
[data-amplify-authenticator] [data-amplify-fieldcontrol] input:focus,
[data-amplify-authenticator] [data-amplify-fieldcontrol] input:hover,
[data-amplify-authenticator] [data-amplify-fieldcontrol] input:active {
  outline: none !important;
  border-color: #e1e5e9 !important;
  box-shadow: none !important;
  background-color: #ffffff !important;
  background: #ffffff !important;
  -webkit-box-shadow: none !important;
}

[data-amplify-authenticator] input[type="email"],
[data-amplify-authenticator] input[type="email"]:focus,
[data-amplify-authenticator] input[type="email"]:hover,
[data-amplify-authenticator] input[type="email"]:active,
[data-amplify-authenticator] form input[type="email"],
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  input[type="email"],
[data-amplify-authenticator] [data-amplify-fieldcontrol] input[type="email"],
[data-amplify-authenticator] .amplify-input[type="email"] {
  border-radius: 8px !important;
  border-top-left-radius: 8px !important;
  border-top-right-radius: 8px !important;
  border-bottom-left-radius: 8px !important;
  border-bottom-right-radius: 8px !important;
  background-color: #ffffff !important;
  background: #ffffff !important;
}

[data-amplify-authenticator] input[type="password"],
[data-amplify-authenticator] input[type="password"]:focus,
[data-amplify-authenticator] input[type="password"]:hover,
[data-amplify-authenticator] input[type="password"]:active,
[data-amplify-authenticator] form input[type="password"],
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  input[type="password"],
[data-amplify-authenticator] [data-amplify-fieldcontrol] input[type="password"],
[data-amplify-authenticator] .amplify-input[type="password"] {
  border-radius: 8px 0 0 8px !important;
  border-top-left-radius: 8px !important;
  border-top-right-radius: 0 !important;
  border-bottom-left-radius: 8px !important;
  border-bottom-right-radius: 0 !important;
  background-color: #ffffff !important;
  background: #ffffff !important;
}

[data-amplify-authenticator] input[type="text"],
[data-amplify-authenticator] input[type="text"]:focus,
[data-amplify-authenticator] input[type="text"]:hover,
[data-amplify-authenticator] input[type="text"]:active,
[data-amplify-authenticator] form input[type="text"],
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  input[type="text"],
[data-amplify-authenticator] [data-amplify-fieldcontrol] input[type="text"],
[data-amplify-authenticator] .amplify-input[type="text"] {
  border-radius: 8px 0 0 8px !important;
  border-top-left-radius: 8px !important;
  border-top-right-radius: 0 !important;
  border-bottom-left-radius: 8px !important;
  border-bottom-right-radius: 0 !important;
  background-color: #ffffff !important;
  background: #ffffff !important;
}

[data-amplify-authenticator] input[type="text"]#totp-code,
[data-amplify-authenticator] input[type="text"]#totp-code:focus,
[data-amplify-authenticator] input[type="text"]#totp-code:hover,
[data-amplify-authenticator] input[type="text"]#totp-code:active,
[data-amplify-authenticator] input[type="text"][placeholder*="6-digit"],
[data-amplify-authenticator] input[type="text"][placeholder*="code"],
[data-amplify-authenticator] input[type="text"][placeholder*="Code"] {
  border-radius: 8px !important;
  border-top-left-radius: 8px !important;
  border-top-right-radius: 8px !important;
  border-bottom-left-radius: 8px !important;
  border-bottom-right-radius: 8px !important;
  background-color: #ffffff !important;
  background: #ffffff !important;
}

[data-amplify-authenticator] input:focus,
[data-amplify-authenticator] input[type="email"]:focus,
[data-amplify-authenticator] input[type="password"]:focus,
[data-amplify-authenticator] input[type="text"]:focus,
[data-amplify-authenticator] form input:focus,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  input:focus,
[data-amplify-authenticator] [data-amplify-fieldcontrol] input:focus {
  outline: none !important;
  border-color: #f670c7 !important;
  box-shadow: 0 0 0 4px rgba(246, 112, 199, 0.12) !important;
  background-color: #ffffff !important;
  background: #ffffff !important;
  -webkit-box-shadow: 0 0 0 4px rgba(246, 112, 199, 0.12) !important;
}

[data-amplify-authenticator] [data-amplify-fieldcontrol],
[data-amplify-authenticator] [data-amplify-field-group-field-wrapper],
[data-amplify-authenticator] [data-amplify-field-group-field-wrapper] input {
  background-color: #ffffff !important;
  background: #ffffff !important;
}

[data-amplify-authenticator] [data-amplify-field-group]:focus-within,
[data-amplify-authenticator] [data-amplify-field-group]:hover,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]:focus-within,
[data-amplify-authenticator] [data-amplify-field-group-field-wrapper]:hover {
  background-color: transparent !important;
  background: transparent !important;
}

[data-amplify-authenticator] input:-webkit-autofill,
[data-amplify-authenticator] input:-webkit-autofill:hover,
[data-amplify-authenticator] input:-webkit-autofill:focus,
[data-amplify-authenticator] input:-webkit-autofill:active {
  -webkit-box-shadow: 0 0 0 30px #ffffff inset !important;
  box-shadow: 0 0 0 30px #ffffff inset !important;
  -webkit-text-fill-color: #000000 !important;
  background-color: #ffffff !important;
  background: #ffffff !important;
}

[data-amplify-authenticator] input::placeholder {
  color: #9ca3af;
  font-size: 14px;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    sans-serif !important;
}

[data-amplify-authenticator] label {
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    sans-serif !important;
  font-weight: 500;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: 0%;
  color: #344054;
  margin-bottom: 4px;
  display: block;
}

[data-amplify-authenticator] [data-amplify-field-group-field-wrapper] button,
[data-amplify-authenticator] button[data-amplify-field-group-show-password],
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  [role="button"],
[data-amplify-authenticator] .amplify-button--link,
[data-amplify-authenticator] [data-amplify-field-group-field-wrapper] > button,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="password"],
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="show"],
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="hide"],
[data-amplify-authenticator] button[data-testid*="password"],
[data-amplify-authenticator] button[class*="password"],
[data-amplify-authenticator] button[class*="show-password"],
[data-amplify-authenticator] button[class*="hide-password"] {
  background-color: #ffffff !important;
  background: #ffffff !important;
  border: 1px solid #e1e5e9 !important;
  border-left: none !important;
  border-radius: 0 8px 8px 0 !important;
  border-top-left-radius: 0 !important;
  border-bottom-left-radius: 0 !important;
  border-top-right-radius: 8px !important;
  border-bottom-right-radius: 8px !important;
  padding: 12px 16px !important;
  height: 50px !important;
  min-height: 50px !important;
  max-height: 50px !important;
  box-sizing: border-box !important;
  cursor: pointer !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-size: 16px !important;
  line-height: 24px !important;
}

[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button:hover,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button:focus,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button:active,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button:visited,
[data-amplify-authenticator]
  button[data-amplify-field-group-show-password]:hover,
[data-amplify-authenticator]
  button[data-amplify-field-group-show-password]:focus,
[data-amplify-authenticator]
  button[data-amplify-field-group-show-password]:active,
[data-amplify-authenticator]
  button[data-amplify-field-group-show-password]:visited,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  [role="button"]:hover,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  [role="button"]:focus,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  [role="button"]:active,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  [role="button"]:visited,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  > button:hover,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  > button:focus,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  > button:active,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="password"]:hover,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="password"]:focus,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="password"]:active,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="show"]:hover,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="show"]:focus,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="show"]:active,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="hide"]:hover,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="hide"]:focus,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]
  button[aria-label*="hide"]:active,
[data-amplify-authenticator] button[data-testid*="password"]:hover,
[data-amplify-authenticator] button[data-testid*="password"]:focus,
[data-amplify-authenticator] button[data-testid*="password"]:active,
[data-amplify-authenticator] button[class*="password"]:hover,
[data-amplify-authenticator] button[class*="password"]:focus,
[data-amplify-authenticator] button[class*="password"]:active,
[data-amplify-authenticator] button[class*="show-password"]:hover,
[data-amplify-authenticator] button[class*="show-password"]:focus,
[data-amplify-authenticator] button[class*="show-password"]:active,
[data-amplify-authenticator] button[class*="hide-password"]:hover,
[data-amplify-authenticator] button[class*="hide-password"]:focus,
[data-amplify-authenticator] button[class*="hide-password"]:active {
  background-color: #ffffff !important;
  background: #ffffff !important;
  border-color: #e1e5e9 !important;
  outline: none !important;
  box-shadow: none !important;
  -webkit-box-shadow: none !important;
}

[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]:has(input[type="password"])
  button {
  background-color: #ffffff !important;
  background: #ffffff !important;
  border: 1px solid #e1e5e9 !important;
  border-left: none !important;
  border-radius: 0 8px 8px 0 !important;
}

[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]:has(input[type="password"])
  button:hover,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]:has(input[type="password"])
  button:focus,
[data-amplify-authenticator]
  [data-amplify-field-group-field-wrapper]:has(input[type="password"])
  button:active {
  background-color: #ffffff !important;
  background: #ffffff !important;
  border-color: #e1e5e9 !important;
  outline: none !important;
  box-shadow: none !important;
}

/* Main Sign In Button Styling */
[data-amplify-authenticator] button[type="submit"],
[data-amplify-authenticator] .amplify-button[type="submit"],
[data-amplify-authenticator] .amplify-button--primary {
  background: #dd2590 !important;
  width: 360px !important;
  height: 44px !important;
  border-radius: 8px !important;
  padding: 10px 18px !important;
  gap: 8px !important;
  opacity: 1 !important;
  border: 1px solid #dd2590 !important;
  color: white !important;
  font-weight: 600 !important;
  font-size: 16px !important;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    sans-serif !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  text-align: center !important;
  margin-top: 32px !important;
  position: relative !important;
}

/* Add border line above Sign In button using pseudo-element */
[data-amplify-authenticator] button[type="submit"]:before,
[data-amplify-authenticator] .amplify-button[type="submit"]:before,
[data-amplify-authenticator] .amplify-button--primary:before {
  content: "" !important;
  position: absolute !important;
  top: -20px !important;
  left: 0 !important;
  width: 100% !important;
  height: 0.5px !important;
  background: #e1e5e9 !important;
  border-top: 0.5px solid #e1e5e9 !important;
  opacity: 0.5 !important;
}

[data-amplify-authenticator] button[type="submit"]:hover,
[data-amplify-authenticator] .amplify-button[type="submit"]:hover,
[data-amplify-authenticator] .amplify-button--primary:hover {
  background: #c11574 !important;
  background-color: #c11574 !important;
  border-color: #c11574 !important;
}

[data-amplify-authenticator] button[type="submit"]:focus,
[data-amplify-authenticator] .amplify-button[type="submit"]:focus,
[data-amplify-authenticator] .amplify-button--primary:focus {
  background: #c11574 !important;
  background-color: #c11574 !important;
  border-color: #c11574 !important;
  outline: none !important;
  box-shadow: none !important;
}

[data-amplify-authenticator] button[type="submit"]:active,
[data-amplify-authenticator] .amplify-button[type="submit"]:active,
[data-amplify-authenticator] .amplify-button--primary:active {
  background: #a01262 !important;
  background-color: #a01262 !important;
  border-color: #a01262 !important;
}

/* Forgot Password Link Styling */
[data-amplify-authenticator] button[data-variation="link"],
[data-amplify-authenticator] .amplify-button--link {
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    sans-serif !important;
  font-weight: 500;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: 0%;
  color: #c11574 !important;
  text-decoration: none !important;
  background: none !important;
  background-color: transparent !important;
  border: none !important;
  border-width: 0 !important;
  border-style: none !important;
  padding: 0 !important;
  margin: -16px auto 0 auto !important;
  outline: none !important;
  box-shadow: none !important;
  -webkit-box-shadow: none !important;
  display: block !important;
  text-align: center !important;
  width: 100% !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
}

[data-amplify-authenticator] button[data-variation="link"]:hover,
[data-amplify-authenticator] .amplify-button--link:hover {
  text-decoration: underline !important;
  color: #a01262 !important;
  background: none !important;
  background-color: transparent !important;
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
  -webkit-box-shadow: none !important;
}

[data-amplify-authenticator] button[data-variation="link"]:focus,
[data-amplify-authenticator] .amplify-button--link:focus {
  text-decoration: underline !important;
  color: #a01262 !important;
  background: none !important;
  background-color: transparent !important;
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
  -webkit-box-shadow: none !important;
}

[data-amplify-authenticator] button[data-variation="link"]:active,
[data-amplify-authenticator] .amplify-button--link:active {
  color: #8a0f56 !important;
  background: none !important;
  background-color: transparent !important;
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
  -webkit-box-shadow: none !important;
}

[data-amplify-router-content] {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.logo-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.sign-in-header {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 1rem;
  border-bottom: 0.5px solid #e1e5e9;
  padding-bottom: 1rem;
}

.divider {
  color: #e1e5e9;
}

.sign-in-header-text {
  display: block;
  font-weight: 600;
  text-align: center;
  color: #101828;
  font-family: Inter;
  font-weight: 600;
  font-size: 1.5rem;
  line-height: 1rem;
  letter-spacing: 0%;
  margin: 0;
  padding: 0;
}

.enter-your-details {
  display: block;
  width: 100%;
  font-family: Inter;
  font-weight: 400;
  font-size: 1rem;
  color: #667085;
  line-height: 1rem;
  letter-spacing: 0%;
  text-align: center;
  padding: 1rem 0;
  margin: 0rem auto;
}

[data-amplify-authenticator] form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

[data-amplify-authenticator] [data-amplify-field-group-field-wrapper] {
  margin-bottom: 16px;
}

[data-amplify-authenticator] [data-amplify-field-group-has-error] input {
  border-color: #d32f2f !important;
  background-color: #ffffff !important;
  background: #ffffff !important;
}

[data-amplify-authenticator] [data-amplify-field-group-has-error] input:focus,
[data-amplify-authenticator] [data-amplify-field-group-has-error] input:hover,
[data-amplify-authenticator] [data-amplify-field-group-has-error] input:active {
  border-color: #d32f2f !important;
  background-color: #ffffff !important;
  background: #ffffff !important;
  box-shadow: none !important;
}

[data-amplify-authenticator] [role="alert"] {
  color: #d32f2f;
  font-size: 13px;
  margin-top: 4px;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    sans-serif !important;
}
</style>
<!-- 
<script setup>
import { Authenticator } from "@aws-amplify/ui-vue";
import "@aws-amplify/ui-vue/styles.css";

import { Amplify } from 'aws-amplify';
import config from '../aws-exports'; // Adjust the path if necessary
Amplify.configure(config);

import { useRouter } from 'vue-router';

const router = useRouter();

function handleStateChange(state) {
  if (state === 'signedIn') {
    router.push('/home'); // Ensure this route exists and points to your HomePage.vue
  }
}
</script>

<template>
  <authenticator initial-state="signIn" @stateChange="handleStateChange">
    <template v-slot="{ user, signOut }">
      <div v-if="user" class="login">
        <h2>Hello {{ user.attributes.preferred_username || user.username || user.attributes.email }}!</h2>
        <button @click="signOut">Sign Out</button>
        <button @click="router.push('/')">Go to Home</button> Manual redirect for testing 
     
      </div>
    </template>
  </authenticator>
</template>

<style scoped>
/* Add some basic styling */
.login {
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 8px;
  background-color: #f9f9f9;
}
</style>
 -->

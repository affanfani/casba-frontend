<script setup>
import { ref, onMounted } from "vue";
import { fetchUserAttributes } from "aws-amplify/auth";

const userId = ref("");

onMounted(async () => {
  try {
    const attrs = await fetchUserAttributes();
    userId.value = attrs.sub || "Unknown User";
  } catch (err) {
    console.error("Error fetching user ID:", err);
    userId.value = "Unavailable";
  }
});
</script>

<template>
  <p class="user-id user-id-1">User ID: {{ userId }}</p>
  <p class="user-id user-id-2">User ID: {{ userId }}</p>
  <p class="user-id user-id-3">User ID: {{ userId }}</p>
</template>

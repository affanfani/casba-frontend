<script setup>
import { ref, computed } from "vue";
import FormField from "@/components/FormField.vue";

defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  modelValue: { type: String, default: "" },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  placeholder: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue"]);
const show = ref(false);
const inputType = computed(() => (show.value ? "text" : "password"));
const update = (val) => emit("update:modelValue", val);
</script>

<template>
  <div class="pf-wrapper">
    <FormField
      :id="id"
      :label="label"
      :type="inputType"
      :model-value="modelValue"
      :required="required"
      :disabled="disabled"
      :placeholder="placeholder"
      @update:modelValue="update"
    />

    <button
      type="button"
      class="pf-toggle"
      :aria-label="show ? 'Hide password' : 'Show password'"
      @click="show = !show"
    >
      <!-- eye -->
      <svg v-if="!show" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
        <path
          d="M1.458 12C3.732 7.943 7.658 5 12 5c4.343 0 8.268 2.943 10.542 7-2.274 4.057-6.2 7-10.542 7-4.342 0-8.268-2.943-10.542-7z"
        />
        <circle cx="12" cy="12" r="3" />
      </svg>

      <!-- eye-off -->
      <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
        <path
          d="M3 3l18 18M9.88 9.88A3 3 0 0112 9c1.657 0 3 1.343 3 3 0 .638-.199 1.228-.536 1.707M6.53 6.53C4.37 8.044 2.81 9.94 1.458 12c2.274 4.057 6.2 7 10.542 7 1.93 0 3.77-.492 5.374-1.363M17.47 17.47C19.63 15.956 21.19 14.06 22.542 12a17.861 17.861 0 00-2.142-2.835M12 5c1.93 0 3.77.492 5.374 1.363"
        />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.pf-wrapper {
  position: relative;
}

.pf-toggle {
  position: absolute;
  right: 0.75rem;
  top: 65%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.25rem;
  height: 1.25rem;
  padding: 0;
  border: none;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
}

.pf-toggle:focus {
  outline: 2px solid #93c5fd;
  outline-offset: 2px;
}

.pf-toggle svg {
  width: 100%;
  height: 100%;
  stroke-width: 2;
  stroke: currentColor;
  fill: none;
}
</style>

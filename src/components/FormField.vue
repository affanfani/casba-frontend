<script setup>
import { ref, computed, watch, onUnmounted } from "vue";

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
  label: {
    type: String,
    default: "",
  },
  type: {
    type: String,
    default: "text",
  },
  modelValue: {
    type: [String, Number],
    default: "",
  },
  required: {
    type: Boolean,
    default: false,
  },
  placeholder: {
    type: String,
    default: "",
  },
  autocomplete: {
    type: String,
    default: "off",
  },
  options: {
    type: Array,
    default: () => [],
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["update:modelValue"]);

const isDropdownOpen = ref(false);

const toggleDropdown = () => {
  if (!props.disabled) {
    isDropdownOpen.value = !isDropdownOpen.value;
  }
};

const selectOption = (value) => {
  emit("update:modelValue", value);
  isDropdownOpen.value = false;
};

const displayValue = computed(() => {
  if (!props.modelValue) return props.placeholder || "Select";
  const option = props.options.find((opt) => opt.value === props.modelValue);
  return option ? option.label : props.modelValue;
});

// Close dropdown when clicking outside
const closeDropdown = (event) => {
  if (!event.target.closest(".form-field__dropdown")) {
    isDropdownOpen.value = false;
  }
};

// Add event listener when dropdown is open
const addOutsideClickListener = () => {
  if (typeof window !== "undefined") {
    document.addEventListener("click", closeDropdown);
  }
};

const removeOutsideClickListener = () => {
  if (typeof window !== "undefined") {
    document.removeEventListener("click", closeDropdown);
  }
};

// Watch dropdown state to manage event listeners
watch(isDropdownOpen, (newValue) => {
  if (newValue) {
    addOutsideClickListener();
  } else {
    removeOutsideClickListener();
  }
});

onUnmounted(() => {
  removeOutsideClickListener();
});

const onDateInput = (e) => {
  if (props.type !== "date") return;

  let v = e.target.value.replace(/[^0-9]/g, "");
  if (v.length > 2) v = v.slice(0, 2) + "-" + v.slice(2);
  if (v.length > 5) v = v.slice(0, 5) + "-" + v.slice(5, 9);

  e.target.value = v;

  // Update the model through the computed property
  displayModel.value = v;
};

const displayModel = computed({
  get() {
    if (
      props.type === "date" &&
      /^\d{4}-\d{2}-\d{2}$/.test(String(props.modelValue))
    ) {
      const [y, m, d] = String(props.modelValue).split("-");
      return `${m}-${d}-${y}`;
    }
    return props.modelValue ?? "";
  },
  set(val) {
    if (props.type !== "date") {
      emit("update:modelValue", val);
      return;
    }

    const cleaned = String(val).replace(/[^0-9-]/g, "");

    // If completely empty, emit empty string
    if (cleaned.length === 0) {
      emit("update:modelValue", "");
      return;
    }

    // If less than 10 characters, it's incomplete - don't emit to preserve partial typing
    if (cleaned.length < 10) {
      return; // This preserves your original behavior for partial dates
    }

    // If exactly 10 characters, validate the full date
    if (cleaned.length === 10) {
      const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(cleaned);
      if (m) {
        const [, mm, dd, yyyy] = m;
        if (isValidDate(mm, dd, yyyy)) {
          // Valid date - emit in YYYY-MM-DD format
          emit("update:modelValue", `${yyyy}-${mm}-${dd}`);
        } else {
          // Invalid complete date - emit empty string to clear validation
          emit("update:modelValue", "");
        }
      } else {
        // Doesn't match expected format - emit empty string
        emit("update:modelValue", "");
      }
    }
  },
});

const isValidDate = (mm, dd, yyyy) => {
  // Basic format checks
  const month = parseInt(mm, 10);
  const day = parseInt(dd, 10);
  const year = parseInt(yyyy, 10);

  // Check ranges
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  if (year < 1900 || year > 2100) return false;

  // Create date and validate it actually exists
  const date = new Date(year, month - 1, day);
  return (
    date instanceof Date &&
    !isNaN(date) &&
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};
</script>

<template>
  <div class="form-field">
    <label v-if="label" :for="id" class="form-field__label">
      {{ label }}{{ required ? "*" : "" }}
    </label>

    <!-- Regular input fields -->
    <input
      v-if="type !== 'select'"
      :id="id"
      :type="type === 'date' ? 'text' : type"
      v-model="displayModel"
      :required="required"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :disabled="disabled"
      class="form-field__input"
      @input="type === 'date' && onDateInput($event)"
      :inputmode="type === 'date' ? 'numeric' : undefined"
      :pattern="type === 'date' ? '\\d{2}-\\d{2}-\\d{4}' : undefined"
      :maxlength="type === 'date' ? 10 : undefined"
    />

    <!-- Custom dropdown -->
    <div
      v-else-if="type === 'select'"
      class="form-field__dropdown"
      :class="{ 'is-open': isDropdownOpen, 'is-disabled': disabled }"
    >
      <button
        type="button"
        :id="id"
        :disabled="disabled"
        class="form-field__dropdown-trigger"
        :class="{ 'has-value': !!modelValue, 'is-open': isDropdownOpen }"
        @click="toggleDropdown"
      >
        <span class="form-field__dropdown-text">{{ displayValue }}</span>
        <div class="form-field__dropdown-icons">
          <!-- Dropdown arrow only -->
          <svg
            class="form-field__dropdown-arrow"
            :class="{ 'is-rotated': isDropdownOpen }"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
          >
            <path
              d="M5 7.5L10 12.5L15 7.5"
              stroke="#667085"
              stroke-width="1.67"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      </button>

      <!-- Dropdown options -->
      <div v-if="isDropdownOpen && !disabled" class="form-field__dropdown-menu">
        <button
          v-for="option in options"
          :key="option.value"
          type="button"
          class="form-field__dropdown-option"
          :class="{ 'is-selected': option.value === modelValue }"
          @click="selectOption(option.value)"
        >
          <span>{{ option.label }}</span>
          <svg
            v-if="option.value === modelValue"
            class="form-field__option-check"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
          >
            <path
              d="M16.6667 5L7.50004 14.1667L3.33337 10"
              stroke="#F670C7"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.form-field {
  display: flex;
  flex-direction: column;
  margin-bottom: 1rem;

  &__label {
    margin-bottom: 0.25rem;
    color: #344054;
    font-weight: 500;
    font-size: 0.875rem;
    line-height: 1.25rem;
    letter-spacing: 0%;
    font-family: Inter;
  }

  &__input {
    width: 100%;
    padding: 0.75rem 1rem;
    border: 1px solid #d0d5dd;
    border-radius: 0.5rem;
    font-size: 1rem;
    color: #101828;
    font-family: Inter;
    font-weight: 400;
    line-height: 1.5rem;
    letter-spacing: 0%;
    background-color: white;
    transition: all 0.2s ease;

    // Only show focus ring when actually focused, not when it has value
    &:focus {
      outline: none;
      border-color: #f670c7;
      box-shadow: 0 0 0 4px rgba(246, 112, 199, 0.12);
    }

    &:disabled {
      background-color: #ffffff;
      color: #6b7280;
      cursor: not-allowed;
      border-color: #e5e7eb;
    }

    &::placeholder {
      color: #667085;
    }
  }

  // Custom dropdown styles
  &__dropdown {
    position: relative;
    width: 100%;

    &.is-disabled {
      opacity: 0.6;
      pointer-events: none;
    }
  }

  &__dropdown-trigger {
    width: 100%;
    padding: 0.75rem 1rem;
    border: 1px solid #d0d5dd;
    border-radius: 0.5rem;
    font-size: 1rem;
    color: #667085;
    font-family: Inter;
    font-weight: 400;
    line-height: 1.5rem;
    background-color: white;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    text-align: left;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      border-color: #f670c7;
    }

    // Only show focus ring when actually focused or open, not just when it has value
    &:focus {
      outline: none;
      border-color: #f670c7;
      box-shadow: 0 0 0 4px rgba(246, 112, 199, 0.12);
    }

    &.is-open {
      border-color: #f670c7;
      box-shadow: 0 0 0 4px rgba(246, 112, 199, 0.12);
    }

    // When dropdown has a value, only change text color, not border/focus styles
    &.has-value {
      color: #101828;
    }

    &:disabled {
      background-color: #ffffff;
      color: #6b7280;
      cursor: not-allowed;
      border-color: #e5e7eb;

      &:hover {
        border-color: #e5e7eb;
      }
    }
  }

  &__dropdown-text {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__dropdown-icons {
    display: flex;
    align-items: center;
    margin-left: 0.5rem;
  }

  &__dropdown-arrow {
    flex-shrink: 0;
    transition: transform 0.2s ease;

    &.is-rotated {
      transform: rotate(180deg);
    }
  }

  &__dropdown-menu {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 1000;
    background: white;
    border: 1px solid #e4e7ec;
    border-radius: 0.5rem;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
      0 2px 4px -1px rgba(0, 0, 0, 0.06);
    margin-top: 0.25rem;
    overflow: hidden;
  }

  &__dropdown-option {
    width: 100%;
    padding: 0.75rem 1rem;
    border: none;
    background: white;
    color: #374151;
    font-family: Inter;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.5rem;
    text-align: left;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: background-color 0.2s ease;

    &:hover {
      background-color: #f9fafb;
    }

    &.is-selected {
      background-color: #fef7f0;
      color: #101828;
    }

    span {
      flex: 1;
    }
  }

  &__option-check {
    flex-shrink: 0;
    margin-left: 0.5rem;
  }
}
</style>

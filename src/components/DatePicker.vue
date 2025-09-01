<script setup>
import {
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
} from "vue";
import BaseButton from "./BaseButton.vue";

const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
  placeholder: {
    type: String,
    default: "Select date",
  },
  required: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    default: "default", // "birth" | "assessment" | "default"
  },
  id: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(["update:modelValue"]);

const isOpen = ref(false);
const currentDate = ref(new Date());
const selectedDate = ref(null);
const dateInputValue = ref("");

// Root wrapper for outside-click detection
const rootRef = ref(null);

// Anchor (input wrapper) to position the popup
const anchorRef = ref(null);

const popupStyle = ref({});
const setPopupPosition = () => {
  const r = anchorRef.value?.getBoundingClientRect();
  if (!r) return;
  const panelW = 320; // match .calendar-container { width: 20rem }
  const gap = 8;
  const left = Math.min(Math.max(8, r.left), window.innerWidth - panelW - 8);
  const top = r.bottom + gap;
  popupStyle.value = { left: `${left}px`, top: `${top}px` };
};

// Initialize selectedDate from modelValue
const initializeSelectedDate = () => {
  if (props.modelValue && props.modelValue !== "") {
    try {
      const date = new Date(props.modelValue);
      if (!isNaN(date.getTime())) {
        selectedDate.value = date;
      } else {
        selectedDate.value = null;
      }
    } catch {
      selectedDate.value = null;
    }
  } else {
    selectedDate.value = null;
  }
};

// Initialize on component setup
initializeSelectedDate();

// Watch for changes in modelValue from parent
watch(
  () => props.modelValue,
  () => {
    initializeSelectedDate();
  },
  { immediate: true }
);

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const monthNamesShort = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const dayNames = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const formatDateForDisplay = (date) => {
  if (!date) return "";
  try {
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return "";
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");
    const year = dateObj.getFullYear();
    return `${month}-${day}-${year}`;
  } catch {
    return "";
  }
};

const formattedDate = computed(() => {
  if (!selectedDate.value) return "";
  return formatDateForDisplay(selectedDate.value) || "";
});

// Format date for the editable text field (e.g., "Jan 6, 2024")
const formatDateForInput = (date) => {
  if (!date) return "";
  try {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return "";

    const month = monthNamesShort[dateObj.getMonth()];
    const day = dateObj.getDate();
    const year = dateObj.getFullYear();
    return `${month} ${day}, ${year}`;
  } catch {
    return "";
  }
};

// Parse date from the editable text field
const parseDateFromInput = (inputStr) => {
  if (!inputStr || inputStr.trim() === "") return null;

  try {
    const date = new Date(inputStr);
    if (!isNaN(date.getTime())) {
      return date;
    }
    return null;
  } catch {
    return null;
  }
};

// Update the free text field when selected date changes
watch(
  selectedDate,
  (newDate) => {
    dateInputValue.value = formatDateForInput(newDate);
  },
  { immediate: true }
);

// Date constraints
const isDateSelectable = (date) => {
  if (props.type === "birth") {
    // Birth dates shouldn't be in the future
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return date <= today;
  }
  if (props.type === "assessment") {
    const today = new Date();
    const futureLimit = new Date();
    futureLimit.setFullYear(futureLimit.getFullYear() + 1);
    return (
      date >= new Date(today.getFullYear() - 10, 0, 1) && date <= futureLimit
    );
  }
  return true;
};

const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear();
  const month = currentDate.value.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = (firstDay.getDay() + 6) % 7; // Monday start

  const days = [];

  // Previous month's trailing days
  const prevMonth = new Date(year, month - 1, 0);
  const prevMonthDays = prevMonth.getDate();
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    days.push({
      day: prevMonthDays - i,
      isCurrentMonth: false,
      isNextMonth: false,
      date: new Date(year, month - 1, prevMonthDays - i),
    });
  }

  // Current month's days
  for (let day = 1; day <= daysInMonth; day++) {
    days.push({
      day,
      isCurrentMonth: true,
      isNextMonth: false,
      date: new Date(year, month, day),
    });
  }

  // Next month's leading days to make 6 rows
  const totalCells = 42;
  const remainingCells = totalCells - days.length;
  for (let day = 1; day <= remainingCells; day++) {
    days.push({
      day,
      isCurrentMonth: false,
      isNextMonth: true,
      date: new Date(year, month + 1, day),
    });
  }

  return days;
});

const toggleCalendar = async () => {
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    if (selectedDate.value) {
      currentDate.value = new Date(selectedDate.value);
      dateInputValue.value = formatDateForInput(selectedDate.value);
    }
    await nextTick();
    setPopupPosition();
  }
};

const navigateMonth = (direction) => {
  currentDate.value = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() + direction,
    1
  );
};

const handleDateClick = (date) => {
  if (!isDateSelectable(date)) return;
  selectedDate.value = date;
  dateInputValue.value = formatDateForInput(date);
};

const handleCancel = () => {
  isOpen.value = false;
  // Reset to original value
  initializeSelectedDate();
  dateInputValue.value = formatDateForInput(selectedDate.value);
};

// Emit in MM/DD/YYYY (to match your prior behavior)
const handleApply = () => {
  isOpen.value = false;
  if (selectedDate.value) {
    const month = (selectedDate.value.getMonth() + 1)
      .toString()
      .padStart(2, "0");
    const day = selectedDate.value.getDate().toString().padStart(2, "0");
    const year = selectedDate.value.getFullYear();
    emit("update:modelValue", `${month}-${day}-${year}`);
  } else {
    emit("update:modelValue", null);
  }
};

const goToToday = () => {
  const today = new Date();
  if (isDateSelectable(today)) {
    currentDate.value = today;
    selectedDate.value = today;
    dateInputValue.value = formatDateForInput(today);

    const month = (today.getMonth() + 1).toString().padStart(2, "0");
    const day = today.getDate().toString().padStart(2, "0");
    const year = today.getFullYear();

    emit("update:modelValue", `${month}-${day}-${year}`);
    isOpen.value = false;
  }
};

const handleDateInputSubmit = () => {
  const parsedDate = parseDateFromInput(dateInputValue.value);
  if (parsedDate && isDateSelectable(parsedDate)) {
    selectedDate.value = parsedDate;
    currentDate.value = parsedDate;
  } else {
    // Reset to previous valid value if parsing fails
    dateInputValue.value = formatDateForInput(selectedDate.value);
  }
};

const isToday = (date) => {
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

const isSameDate = (date1, date2) => {
  if (!date1 || !date2) return false;
  return date1.toDateString() === date2.toDateString();
};

const getDayClasses = (dayObj) => {
  const classes = [];

  if (dayObj.isCurrentMonth) {
    classes.push("current-month");
  } else {
    classes.push("other-month");
  }

  if (isSameDate(dayObj.date, selectedDate.value)) {
    classes.push("selected");
  }

  if (isToday(dayObj.date) && !isSameDate(dayObj.date, selectedDate.value)) {
    classes.push("today");
  }

  if (!isDateSelectable(dayObj.date)) {
    classes.push("disabled");
  }

  return classes.join(" ");
};

// Global listeners for click-outside, Esc, and reposition on scroll/resize
const onDocMouseDown = (e) => {
  if (!isOpen.value) return;
  const root = rootRef.value;
  if (root && !root.contains(e.target)) {
    handleCancel();
  }
};

const onDocKeyDown = (e) => {
  if (e.key === "Escape" && isOpen.value) handleCancel();
};

onMounted(() => {
  document.addEventListener("mousedown", onDocMouseDown);
  document.addEventListener("keydown", onDocKeyDown);
  window.addEventListener("resize", setPopupPosition);
  window.addEventListener("scroll", setPopupPosition, true);
});

onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDocMouseDown);
  document.removeEventListener("keydown", onDocKeyDown);
  window.removeEventListener("resize", setPopupPosition);
  window.removeEventListener("scroll", setPopupPosition, true);
});
</script>

<template>
  <div class="date-picker-wrapper" ref="rootRef">
    <!-- Input field that triggers calendar -->
    <div class="input-wrapper" ref="anchorRef" @click="toggleCalendar">
      <input
        :id="id"
        :value="formattedDate"
        :placeholder="placeholder"
        :required="required"
        readonly
        class="date-input"
      />
      <svg
        class="calendar-icon"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="16" y1="2" x2="16" y2="6"></line>
        <line x1="8" y1="2" x2="8" y2="6"></line>
        <line x1="3" y1="10" x2="21" y2="10"></line>
      </svg>
    </div>

    <!-- Calendar popup -->
    <div v-if="isOpen" class="calendar-popup" :style="popupStyle">
      <div class="calendar-container">
        <!-- Header with month navigation -->
        <div class="calendar-header">
          <button
            @click="navigateMonth(-1)"
            class="nav-button"
            aria-label="Previous month"
            type="button"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <polyline points="15,18 9,12 15,6"></polyline>
            </svg>
          </button>

          <h2 class="month-year">
            {{ monthNames[currentDate.getMonth()] }}
            {{ currentDate.getFullYear() }}
          </h2>

          <button
            @click="navigateMonth(1)"
            class="nav-button"
            aria-label="Next month"
            type="button"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <polyline points="9,18 15,12 9,6"></polyline>
            </svg>
          </button>
        </div>

        <!-- Date input and Today button -->
        <div class="today-section">
          <input
            type="text"
            v-model="dateInputValue"
            @keydown.enter.stop="handleDateInputSubmit"
            @blur.stop="handleDateInputSubmit"
            @focus.stop
            @click.stop
            class="date-input-field"
          />
          <button type="button" @click.stop="goToToday" class="today-button">
            Today
          </button>
        </div>

        <!-- Day names header -->
        <div class="weekdays">
          <div v-for="day in dayNames" :key="day" class="weekday">
            {{ day }}
          </div>
        </div>

        <!-- Calendar grid -->
        <div class="calendar-grid">
          <button
            type="button"
            v-for="(dayObj, index) in calendarDays"
            :key="index"
            @click="handleDateClick(dayObj.date)"
            :class="getDayClasses(dayObj)"
            :disabled="!isDateSelectable(dayObj.date)"
            class="day-button"
          >
            {{ dayObj.day }}
          </button>
        </div>

        <!-- Action buttons -->
        <div class="action-buttons">
          <BaseButton
            type="button"
            @click="handleCancel"
            class="cancel-button"
            size="small"
            variant="secondary"
            >Cancel</BaseButton
          >
          <BaseButton
            @click="handleApply"
            type="button"
            class="apply-button"
            size="small"
            variant="primary"
            >Apply</BaseButton
          >
        </div>
      </div>
    </div>

    <!-- Backdrop -->
    <div v-if="isOpen" class="backdrop" @click="handleCancel"></div>
  </div>
</template>

<style scoped>
.date-picker-wrapper {
  position: relative;
}

.input-wrapper {
  position: relative;
  cursor: pointer;
}

.date-input {
  width: 100%;
  padding: 0.75rem 2.5rem 0.75rem 1rem;
  border: 1px solid #d0d5dd;
  border-radius: 0.5rem;
  font-size: 1rem;
  color: #101828;
  font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto,
    "Helvetica Neue", Arial, "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji";
  font-weight: 400;
  line-height: 1.5rem;
  cursor: pointer;
  background-color: white;
}

.date-input:focus {
  outline: none;
  border-color: #f670c7;
  box-shadow: 0 0 0 4px rgba(246, 112, 199, 0.12);
}

.date-input::placeholder {
  color: #667085;
}

.calendar-icon {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #667085;
  pointer-events: none;
}

/* Popup uses viewport coordinates supplied by JS */
.calendar-popup {
  position: fixed;
  z-index: 50;
}

.calendar-container {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
  width: 20rem; /* 320px */
  padding: 1rem;
}

.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.nav-button {
  padding: 0.375rem;
  border-radius: 0.375rem;
  color: #6b7280;
  transition: all 0.2s;
  border: none;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-button:hover {
  background-color: #f3f4f6;
  color: #374151;
}

.month-year {
  font-size: 1.125rem;
  font-weight: 500;
  color: #1f2937;
  margin: 0;
}

.weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.25rem;
  margin-bottom: 0.5rem;
}

.weekday {
  text-align: center;
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  padding: 0.5rem 0;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.25rem;
}

.day-button {
  width: 2.25rem;
  height: 2.25rem;
  font-size: 0.875rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  border: none;
  background: none;
  cursor: pointer;
  font-weight: 400;
}

.day-button.current-month {
  color: #1f2937;
}

.day-button.current-month:hover:not(.disabled):not(.selected) {
  background-color: #f3f4f6;
}

.day-button.other-month {
  color: #9ca3af;
}

.day-button.other-month:hover:not(.disabled):not(.selected) {
  background-color: #f9fafb;
}

.day-button.selected {
  background-color: #f670c7;
  color: white;
  font-weight: 500;
}

.day-button.selected:hover {
  background-color: #e879c7;
}

.day-button.today:not(.selected) {
  background-color: #dbeafe;
  color: #2563eb;
}

.day-button.disabled {
  opacity: 0.3;
  cursor: not-allowed;
  background-color: transparent !important;
}

.today-section {
  display: flex;
  justify-content: flex-start;
  align-items: stretch;
  gap: 0.75rem;
  margin: 0.5rem 0 1rem 0;
}

:where(.today-section) {
  --ctrl-h: 36px;
}

.date-input-field {
  flex: 1;
  height: var(--ctrl-h);
  padding: 0 0.75rem;
  border: 1px solid #d0d5dd;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  line-height: normal;
  color: #374151;
  font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto,
    "Helvetica Neue", Arial, "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji";
  background-color: #fff;
  outline: none;
  box-sizing: border-box;
}

.date-input-field:focus {
  border-color: #f670c7;
  box-shadow: 0 0 0 2px rgba(246, 112, 199, 0.12);
}

.today-button {
  height: var(--ctrl-h);
  padding: 0 1rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  line-height: 1;
  color: #344054;
  background: none;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  margin: 0;
  box-sizing: border-box;
}

.today-button:hover {
  background-color: #f8fafc;
  border-color: #d1d5db;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 1.25rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}
</style>

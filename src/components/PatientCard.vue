<script setup>
import { computed } from "vue";
import { RouterLink } from "vue-router";
import { parseAwsLocalDate } from "@/utils/form-validation.js";

const props = defineProps({
  patient: {
    type: Object,
    required: true,
  },
  isExpanded: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["toggle-expanded"]);

// Computed properties
const displayName = computed(() => {
  const parts = [];
  if (props.patient?.fname) parts.push(props.patient.fname);
  if (props.patient?.lname) parts.push(props.patient.lname);
  const name = parts.join(" ").trim();
  const backup = (props.patient?.patientId) ? props.patient.patientId : "";
  return name || backup;
});

const sortedAssessments = computed(() => {
  return [...props.patient.assessments].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
});

// Methods
const toggleExpanded = () => {
  emit("toggle-expanded", props.patient.patientId);
};

// Date formatting utility function
const formatAssessmentDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = parseAwsLocalDate(dateString);
  if (!(date instanceof Date) || isNaN(date)) return "N/A";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
    .format(date)
    .replace(",", "");
};
</script>

<template>
  <div class="expander" :class="{ active: isExpanded }">
    <!-- Main Patient Row -->
    <div
      class="expander-short"
      @click="toggleExpanded"
      @keydown.enter.prevent="toggleExpanded"
      @keydown.space.prevent="toggleExpanded"
      :aria-expanded="isExpanded"
      role="button"
      tabindex="0"
    >
      <div class="label">
        <div class="patient-info">
          <div v-if="displayName" class="patient-name title">
            {{ displayName }}
          </div>
        </div>

        <p class="subtitle">Sex: {{ patient.sex }}, Age: {{ patient.age }}</p>
      </div>
      <i class="arrow" :class="{ down: !isExpanded, up: isExpanded }"></i>
    </div>

    <!-- Patient Assessments (Expanded content) -->
    <div v-show="isExpanded" class="expander-long">
      <div class="history-list">
        <div
          v-for="assessment in sortedAssessments"
          :key="assessment.assessmentId"
          class="item"
        >
          <p>Assessment Date: {{ formatAssessmentDate(assessment.date) }}</p>
          <p>
            Status:
            <span v-if="assessment.status === 'successful'" class="complete"
              >Completed</span
            >
            <span
              v-else-if="assessment.status === 'inProgress'"
              class="processing"
              >Processing</span
            >
            <span v-else-if="assessment.status === 'fail'" class="danger"
              >Failed</span
            >
          </p>

          <!-- Show result message if status is progress or failed -->
          <div v-if="assessment.status === 'inProgress'" class="result-message">
            <p>Your files are being processed. Please wait 10–15 minutes.</p>
          </div>
          <div v-if="assessment.status === 'fail'" class="danger">
            <p>ERROR: {{ assessment.result_message.split(":")[1]?.trim() }}</p>
          </div>

          <!-- Show View Report link if completed -->
          <div v-if="assessment.status === 'successful'" class="commands">
            <RouterLink
              className="view-report-link"
              :to="{
                name: 'AssessmentResult',
                params: { id: assessment.assessmentId },
              }"
            >
              View Report
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.danger {
  color: red;
}
.expander {
  border-bottom: 1px solid #c8c8c8;
  outline: none;
  transition: 0.2s ease-out;
  position: relative;
  background-color: #ffffff;
  padding: 1rem 1.5rem;
}
.expander:last-child {
  border: none;
}
.expander .label {
  cursor: pointer;
  background: white;
  position: relative;
  z-index: 2;
  padding: 1rem;
}
.expander .arrow {
  cursor: pointer;
  position: absolute;
  z-index: 3;
  top: 40px;
  right: 30px;
  border: solid black;
  background: white;
  border-width: 0 3px 3px 0;
  display: inline-block;
  padding: 3px;
  transform: rotate(45deg);
  -webkit-transform: rotate(45deg);
  transition: 0.2s ease-out;
}
.expander.active .arrow {
  transform: rotate(225deg);
  -webkit-transform: rotate(225deg);
}

.expander-long {
  opacity: 0;
  padding: 0 1rem;
  transition: all 0.5s ease-out;
  transform: translateY(-2em);
  max-height: 0px;
  overflow: hidden;
  position: relative;
  z-index: 1;
}
.expander.active .expander-long {
  opacity: 1;
  padding: 0 15px 15px 15px;
  transform: translateY(0);
  max-height: 300px;
}

.history-list {
  padding-left: 30px;
}

.history-list .item {
  padding: 1rem;
  position: relative;
  border-top: 1px solid black;
}
.history-list .item:nth-child(1) {
  border: 0;
}
.history-list .complete {
  font-weight: bold;
  color: green;
}
.history-list .processing {
  color: gray;
}
.history-list .item .commands {
  position: absolute;
  top: 20px;
  right: 15px;
}

.view-report-link {
  color: #dd2590;
  font-weight: 600;
}
</style>

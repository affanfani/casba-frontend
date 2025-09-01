<script setup>
import { ref, computed, onMounted } from "vue";
import PatientCard from "../components/PatientCard.vue";
import PageHeader from "../components/PageHeader.vue";
import LoadingSpinner from "../components/LoadingSpinner.vue";
import { generateClient } from "aws-amplify/api";
import { listCasbaSubjectAssessments } from "@/graphql/queries";
import { getCurrentUser } from "aws-amplify/auth";
import { useToast } from "vue-toastification";
import UserIDComponent from "../components/UserIDComponent.vue";
// Import form validation utilities
import {
  fetchAssessmentsDefensively,
  parseAwsLocalDate,
} from "@/utils/form-validation.js";

// Reactive data
const session = ref({ name: "", id: "", org: "", version: 0 });
const rawPatients = ref([]);
const totalAssessments = ref(0);
const loading = ref(true);
const error = ref(null);
const patientMap = {};

// Initialize the toast object
const toast = useToast();
const client = generateClient();

// Expanded state management
const expandedPatientIds = ref([]);

const toggleExpanded = (id) => {
  const index = expandedPatientIds.value.indexOf(id);
  if (index > -1) {
    expandedPatientIds.value.splice(index, 1);
  } else {
    expandedPatientIds.value.push(id);
  }
};

const isExpanded = (id) => expandedPatientIds.value.includes(id);

// Handle view report action
const handleViewReport = (assessmentId) => {
  console.log(`Viewing report for assessment: ${assessmentId}`);
};

// Sorting state
const sortDirection = ref("desc"); // 'asc' or 'desc'

// Computed property for sorted patients
const patients = computed(() => {
  if (!rawPatients.value.length) return [];

  return [...rawPatients.value].sort((a, b) => {
    // Get the most recent assessment date for each patient
    const getLatestDate = (patient) => {
      if (!patient.assessments || !patient.assessments.length)
        return new Date(0);
      const latestAssessment = patient.assessments.reduce((latest, current) => {
        const latestDate = parseAwsLocalDate(latest.date);
        const currentDate = parseAwsLocalDate(current.date);
        return currentDate > latestDate ? current : latest;
      });
      return parseAwsLocalDate(latestAssessment.date) ?? new Date(0);
    };

    const dateA = getLatestDate(a);
    const dateB = getLatestDate(b);

    if (sortDirection.value === "desc") {
      return dateB - dateA; // Most recent first
    } else {
      return dateA - dateB; // Oldest first
    }
  });
});

// Fetch the ownerId from AWS Cognito
const getOwnerId = async () => {
  try {
    const user = await getCurrentUser();
    const ownerId = user.username;
    return ownerId;
  } catch (err) {
    console.error("Error getting current user:", err);
    return null;
  }
};

// Calculate age from DOB
const calculateAge = (dob) => {
  if (!dob || dob === "") {
    return "Unknown";
  }

  try {
    const today = new Date();
    const birthDate = new Date(dob);

    if (isNaN(birthDate.getTime())) {
      return "Unknown";
    }

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  } catch (error) {
    console.warn("Error calculating age for DOB:", dob, error);
    return "Unknown";
  }
};

// Poll the in-progress assessments
// const pollAssessments = async (ownerId, inProgressRecords) => {
//   const interval = setInterval(async () => {
//     try {
//       // Use defensive fetching for polling too
//       const assessments = await fetchAssessmentsDefensively(
//         client,
//         listCasbaSubjectAssessments,
//         { filter: { owner: { eq: ownerId }, status: { eq: "inProgress" } } }
//       );

//       if (
//         assessments.length === 0 ||
//         assessments.length < inProgressRecords.length
//       ) {
//         // Check status of previously tracked subjects
//         for (const record of inProgressRecords) {
//           const subjectId = record.patientId;

//           try {
//             const subjectAssessments = await fetchAssessmentsDefensively(
//               client,
//               listCasbaSubjectAssessments,
//               { filter: { subject_id: { eq: subjectId } } }
//             );

//             const assessment = subjectAssessments[0];
//             const status = assessment ? assessment.status : null;

//             if (status === "inProgress") {
//               continue;
//             }

//             // Find and update patient status
//             const patient = rawPatients.value.find(
//               (patient) => patient.patientId === subjectId
//             );
//             if (patient) {
//               const assessmentToUpdate = patient.assessments.find(
//                 (a) => a.assessmentId === assessment?.id
//               );
//               if (assessmentToUpdate) {
//                 assessmentToUpdate.status = status;
//                 patient.status = status;
//               }
//             }

//             // Show notification
//             if (status === "successful") {
//               toast.success(
//                 `Success! Your assessment-${subjectId} has been processed.`
//               );
//               localStorage.removeItem("subject_id");
//               localStorage.removeItem("owner");
//             } else if (status === "fail") {
//               toast.error(
//                 `Oops! Something went wrong during processing of assessment-${subjectId}. Please upload the files again.`
//               );
//               localStorage.removeItem("subject_id");
//               localStorage.removeItem("owner");
//             }
//           } catch (pollError) {
//             console.error(`Error polling assessment ${subjectId}:`, pollError);
//           }
//         }

//         clearInterval(interval);
//         console.log("All assessments are either complete or failed");
//       }
//     } catch (err) {
//       console.error("Error during polling:", err);
//       clearInterval(interval);
//     }
//   }, 10000);
// };

// Process assessment data into patient format
const processAssessmentData = (assessments) => {
  const processedPatientMap = {};
  let processedCount = 0;
  let skippedCount = 0;

  assessments.forEach((assessment) => {
    try {
      const patientId = assessment.subject_id;

      if (!patientId || patientId === "") {
        console.warn(
          "Skipping assessment without valid subject_id:",
          assessment.id
        );
        skippedCount++;
        return;
      }

      if (!processedPatientMap[patientId]) {
        processedPatientMap[patientId] = {
          patientId,
          fname: assessment.subject_first_name || "",
          lname: assessment.subject_last_name || "",
          minitial: assessment.subject_middle_initial || "",
          sex: assessment.subject_sex || "Unknown",
          dob: assessment.subject_dob,
          age: calculateAge(assessment.subject_dob),
          status: assessment.status || "Unknown",
          result_message: assessment.result_message || "",
          assessments: [],
        };
      }

      if (assessment.id && assessment.assessment_date) {
        processedPatientMap[patientId].assessments.push({
          assessmentId: assessment.id,
          date: assessment.assessment_date,
          status: assessment.status || "Unknown",
          result_message: assessment.result_message || "",
        });
        processedCount++;
      } else {
        console.warn(
          "Skipping assessment without valid ID or date:",
          assessment
        );
        skippedCount++;
      }
    } catch (processingError) {
      console.error(
        "Error processing assessment:",
        assessment,
        processingError
      );
      skippedCount++;
    }
  });

  console.log(
    `Processed ${processedCount} assessments, skipped ${skippedCount}`
  );

  return Object.values(processedPatientMap).map((patient) => {
    // Sort assessments by date (most recent first)
    patient.assessments.sort((a, b) => {
      const da = parseAwsLocalDate(a.date);
      const db = parseAwsLocalDate(b.date);
      return (db?.getTime() ?? 0) - (da?.getTime() ?? 0);
    });
    return patient;
  });
};

// FIXED: On mount, fetch assessments using defensive approach
onMounted(async () => {
  try {
    const db = require("../../test-db.json");
    session.value = db.session;

    const ownerId = await getOwnerId();
    if (!ownerId) {
      throw new Error("Unable to get user ID");
    }

    console.log("Fetching assessments for owner:", ownerId);

    // FIXED: Use defensive fetching from the start
    const assessments = await fetchAssessmentsDefensively(
      client,
      listCasbaSubjectAssessments,
      { filter: { owner: { eq: ownerId } } }
    );

    console.log(`Loaded ${assessments.length} assessments`);

    // Process the data
    const processedPatients = processAssessmentData(assessments);

    // Update global state - use rawPatients instead of patients
    rawPatients.value = processedPatients;
    totalAssessments.value = assessments.length;

    // Update the global patientMap for polling
    processedPatients.forEach((patient) => {
      patientMap[patient.patientId] = patient;
    });

    if (assessments.length === 0) {
      console.log("No assessments found for this user");
    }
  } catch (err) {
    console.error("Error fetching assessments:", err);
    error.value = `Failed to load assessments: ${err.message}`;
    toast.error(
      "Failed to load assessments. Please refresh the page or contact support if the problem persists."
    );
  } finally {
    loading.value = false;
  }
});

// // FIXED: Initialize polling after 5 seconds
// setTimeout(async () => {
//   try {
//     const ownerId = await getOwnerId();
//     if (!ownerId) {
//       console.warn("Cannot initialize polling: no user ID available");
//       return;
//     }

//     const inProgressRecords = Object.values(patientMap).filter(
//       (patient) => patient.status === "inProgress"
//     );

//     if (inProgressRecords.length > 0) {
//       console.log(
//         `Starting polling for ${inProgressRecords.length} in-progress assessments`
//       );
//       pollAssessments(ownerId, inProgressRecords);
//     } else {
//       console.log("No in-progress assessments to poll");
//     }
//   } catch (err) {
//     console.error("Error during polling setup:", err);
//   }
// }, 5000);
</script>

<template>
  <div class="wrapper">
    <!-- Restore original structure -->
    <!-- <div id="userID">{{ session.id }}</div> -->

    <!-- Main Content with original structure -->
    <div class="container box-shadow">
      <PageHeader
        title="Patient reports"
        :action-link="{
          text: '+ New Assessment',
          to: { name: 'Upload-Report' },
        }"
      />

      <!-- Sort Info -->
      <div class="sort">
        <p class="float left">Sorted by: Most Recent Assessment</p>
      </div>

      <!-- Loading State -->
      <div class="patient-list" v-if="loading">
        <LoadingSpinner />
      </div>

      <!-- Empty State -->
      <div class="patient-list" v-else-if="!patients.length">
        <p>No assessments found.</p>
      </div>

      <!-- Patient List -->
      <div v-else class="patient-list">
        <PatientCard
          v-for="patient in patients"
          :key="patient.patientId"
          :patient="patient"
          :is-expanded="isExpanded(patient.patientId)"
          @toggle-expanded="toggleExpanded"
          @view-report="handleViewReport"
        />
      </div>

      <!-- Error State -->
      <div v-if="error" class="patient-list">
        <p class="danger">{{ error }}</p>
      </div>
    </div>
    <UserIDComponent />
  </div>
</template>

<style lang="scss" scoped>
#wrapper {
  min-height: 100vh;
  background-color: #f9fafb;
}

.user-info {
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
}

.main-content {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 2rem;

  @media (max-width: 768px) {
    padding: 1rem;
  }
}

.reports-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0.5rem 0;
}

.heading {
  font-size: 1.875rem;
  font-weight: 700;
  color: #111827;
  margin: 0 auto;

  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
}

.sort {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #6b7280;
  height: 1.25rem;
}

.sort .float.left {
  margin: 0;
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
}

.patient-list {
  background-color: #ffffff;
  box-shadow: 0 0 5px hsl(0deg 0% 67.87%);
  border-radius: 0.25rem;
  p {
    text-align: center;
    padding: 2rem;
    color: #6b7280;
  }
}

.danger {
  color: red;
}
</style>

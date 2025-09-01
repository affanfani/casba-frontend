<script setup>
import { generateClient } from "aws-amplify/api";
import { listCasbaSubjectAssessments } from "@/graphql/queries";
import { getCurrentUser } from "aws-amplify/auth";
import { useToast } from "vue-toastification";
import { fetchAssessmentsDefensively } from "@/utils/form-validation.js";
import { onMounted, ref } from "vue";

import HeaderNavbar from "./components/HeaderNavbar.vue";

const client = generateClient();
const toast = useToast();
const intervalRun = ref(true)

onMounted(async () => {
  handlePollAssessment()
})

const getOwnerId = async () => {
  try {
    const user = await getCurrentUser();
    return user.username;
  } catch (err) {
    console.error("Error getting current user:", err);
    return null;
  }
};

// Poll the in-progress assessments
const pollAssessments = async (ownerId, assessmentsRecords) => {
  intervalRun.value = false
  const interval = setInterval(async () => {
    try {
      console.log("Polling for assessments...");

      // Fetch assessments that are in progress
      const assessments = await fetchAssessmentsDefensively(
        client,
        listCasbaSubjectAssessments,
        {
          filter: {
            owner: { eq: ownerId },
            status: { eq: "inProgress" },
          },
        }
      );

      // If there are no in-progress assessments or if the assessments are less than the expected records
      if (assessments.length === 0 || assessments.length < assessmentsRecords.length) {
        // Loop through each missing assessmentRecord
        for (let assessmentsRecord of assessmentsRecords) {
          const subjectId = assessmentsRecord.subject_id;

          // Fetch the status of the assessment record
          const res = await fetchAssessmentsDefensively(
            client,
            listCasbaSubjectAssessments,
            {
              filter: {
                subject_id: { eq: subjectId },
                owner: { eq: ownerId },
              },
            }
          );

          const assessment = res[0]; // Assuming this returns an array
          const status = assessment ? assessment.status : null;

          // If the status is still in progress, skip it and continue polling
          if (status === "inProgress") {
            continue
          }

          // Show appropriate toast notification based on status
          if (status === "successful") {
            localStorage.removeItem("subject_id");
            localStorage.removeItem("owner");
            toast.success(`Success! Your assessment-${subjectId} has been processed.`);
          } else if (status === "fail") {
            toast.error(`Oops! Something went wrong during processing of assessment-${subjectId}. Please upload the files again.`);
            localStorage.removeItem("subject_id");
            localStorage.removeItem("owner");
          }
        }

        clearInterval(interval);
        intervalRun.value = true
        console.log("All assessments are either complete or failed");
      }
    } catch (err) {
      console.error("Error fetching assessments:", err);
      clearInterval(interval);
    }
  }, 10000);
};

// Initialize polling after 7 seconds
const handlePollAssessment = async () => {
  console.log("getting it")
  setTimeout(async () => {
    try {
      const ownerId = await getOwnerId();

      // Query for in-progress assessments
      const response = await client.graphql({
        query: listCasbaSubjectAssessments,
        variables: {
          filter: {
            owner: { eq: ownerId },
            status: { eq: "inProgress" },
          },
        },
      });

      const assessments = response.data.listCasbaSubjectAssessments.items;

      if (assessments.length > 0 && intervalRun.value == true) {
        pollAssessments(ownerId, assessments);
      } else {
        console.log("No in-progress assessments found, polling again...");
      }
    } catch (err) {
      console.error("Error during setup:", err);
    }
  }, 5000);
}
</script>

<template>
  <div id="app">
    <!-- This is where route-specific components will be injected -->
    <RouterView v-slot="{ route, Component }" @upload-success="handlePollAssessment">
      <HeaderNavbar v-if="!route.meta?.hideNavbar" />
      <component :is="Component" />
    </RouterView>
    <div id="footer">© 2025 Vistim Labs. All Rights Reserved.</div>
  </div>
</template>

<style>
#app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
#footer {
  width: 100%;
  text-align: center;
  background: transparent;
}
</style>

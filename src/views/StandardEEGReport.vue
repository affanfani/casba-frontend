<script setup>
import { ref, onMounted, computed, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { generateClient } from "aws-amplify/api";
import { getCasbaSubjectAssessment } from "@/graphql/queries";
import { updateCasbaSubjectAssessment } from "@/graphql/mutations";
import BaseButton from "@/components/BaseButton.vue";
import LoadingSpinner from "@/components/LoadingSpinner.vue";
import UserIDComponent from "../components/UserIDComponent.vue";

const route = useRoute();
const router = useRouter();
const client = generateClient();

const patientData = ref({});
const assessmentDate = ref("");
const physicianNotes = ref("");
const IndicationsForStudy = ref(
  `This patient is a ${patientData.value.age}-year-old ${patientData.value.sex} with symptoms of disorientation.This study is being completed to review for abnormal electrographic signals and further analyze the data.`
);
const eegMethods = ref(
  `This is a __-minute, 24-channel EEG performed with electrode placement according to the 10–20 international system. This includes a 1-lead EKG which was monitored. Activations were performed per protocol. The patient was initially awake and alert.`
);
const eegDescription = ref(
  `Background was symmetric. Posterior dominant rhythm was present. Nofocal sharp waves, slow waves, or seizures were noted. The patient did achieve brief drowsiness. A snapshot of the recording is attached. An in-depth analysis is available in the attached Ceregram report.`
);
const eegImpression = ref(
  `This is a normal adult awake and drowsy electroencephalogram. Clinical correlation is advised.`
);
const boardCertified = ref("Board Certified(ABPN), Neurology");
const isLoading = ref(false);

const fullName = computed(
  () =>
    `${patientData.value.firstName?.toUpperCase() || ""} ${
      patientData.value.lastName?.toUpperCase() || ""
    }`
);

const goBack = () => router.back();

onMounted(async () => {
  isLoading.value = true;
  const assessmentId = route.params.id;
  try {
    nextTick();
    const response = await client.graphql({
      query: getCasbaSubjectAssessment,
      variables: { id: assessmentId },
    });
    const assessment = response.data.getCasbaSubjectAssessment;
    patientData.value = {
      firstName: assessment.subject_first_name,
      lastName: assessment.subject_last_name,
      dob: assessment.subject_dob,
      sex: assessment.subject_sex,
      age: calculateAge(assessment.subject_dob),
      patientId: assessment.subject_id,
      report_url: assessment.eeg_snapshot_url,
    };
    assessmentDate.value = assessment.assessment_date;
    IndicationsForStudy.value =
      assessment.indications_for_study || IndicationsForStudy.value;
    eegMethods.value = assessment.eeg_methods || eegMethods.value;
    eegDescription.value = assessment.eeg_description || eegDescription.value;
    eegImpression.value = assessment.eeg_impression || eegImpression.value;
    physicianNotes.value = assessment.physician_notes || physicianNotes.value;
    boardCertified.value = assessment.board_certified || boardCertified.value;
  } catch (e) {
    console.error(e);
  } finally {
    isLoading.value = false;
  }
});

function calculateAge(dob) {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  ) {
    age--;
  }
  return age;
}

const handlePrint = async () => {
  await nextTick();
  const img = document.querySelector(".eeg-img img");
  if (img && !img.complete) {
    img.onload = () => window.print();
    img.onerror = () => window.print();
  } else {
    window.print();
  }
};


const assessmentId = route.params.id;
const saveIndicationsForStudy = async () => {
  await client.graphql({
    query: updateCasbaSubjectAssessment,
    variables: {
      input: {
        id: assessmentId,
        indications_for_study: IndicationsForStudy.value,
      },
    },
  });
}

const saveEegMethods = async () =>{
  await client.graphql({
    query: updateCasbaSubjectAssessment,
    variables: {
      input: {
        id: assessmentId,
        eeg_methods: eegMethods.value,
      },
    },
  });
}

const saveEegDescription = async () => {
  await client.graphql({
    query: updateCasbaSubjectAssessment,
    variables: {
      input: {
        id: assessmentId,
        eeg_description: eegDescription.value,
      },
    },
  });
}

const saveEegImpression = async () => {
  await client.graphql({
    query: updateCasbaSubjectAssessment,
    variables: {
      input: {
        id: assessmentId,
        eeg_impression: eegImpression.value,
      },
    },
  });
}

const savePhysicianNotes = async () => {
  await client.graphql({
    query: updateCasbaSubjectAssessment,
    variables: {
      input: {
        id: assessmentId,
        physician_notes: physicianNotes.value,
      },
    },
  });
}

const saveBoardCertified = async () => {
  await client.graphql({
    query: updateCasbaSubjectAssessment,
    variables: {
      input: {
        id: assessmentId,
        board_certified: boardCertified.value,
      },
    },
  });
}
</script>

<template>
  <div class="loading-container" v-if="isLoading">
    <LoadingSpinner
      size="large"
      message="Loading EEG report..."
      aria-label="Loading electroencephalography report"
    />
  </div>
  <div class="report-container" v-else>
    <div class="button-bar">
      <BaseButton
        variant="primary"
        :disabled="isLoading"
        size="small"
        >Save Changes (Only)</BaseButton
      >
      <BaseButton variant="primary" @click="goBack" size="small"
        >Back to Ceregram Report</BaseButton
      >
      <BaseButton variant="primary" @click="handlePrint" size="small"
        >Print Standard Report</BaseButton
      >
    </div>

    <div class="report-body" id="reportContent">
      <header class="report-header">
        <h1>Electroencephalography Report</h1>
      </header>

      <section class="section patient-info">
        <p><strong>Patient Name:</strong> {{ fullName }}</p>
        <p>
          <strong>Medical Record Number:</strong> {{ patientData.patientId }}
        </p>
        <p><strong>Date of Birth:</strong> {{ patientData.dob }}</p>
        <p><strong>Date of Study:</strong> {{ assessmentDate }}</p>
        <p>
          <strong>Requesting Provider:</strong>
          ________________________________________
        </p>
      </section>

      <section class="section">
        <p class="print-only">
          <strong>Indications for Study:</strong> {{ IndicationsForStudy }}
        </p>

        <p class="disable-block">
          <strong>Indications for Study:</strong>
          <textarea
            v-model="IndicationsForStudy"
            rows="3"
            placeholder="Write Indications for Study..."
            class="notes-input screen-only"
            @blur="saveIndicationsForStudy"
          ></textarea>
        </p>
      </section>

      <section class="section">
        <p>
          <strong>Current Medication List:</strong>
          ________________________________________
        </p>
      </section>

      <section class="section">
        <p class="print-only">
          <strong>Electroencephalogram (EEG) Methods:</strong> {{ eegMethods }}
        </p>

        <p class="disable-block">
          <strong>Electroencephalogram (EEG) Methods:</strong>
          <textarea
            v-model="eegMethods"
            rows="3"
            placeholder="Write Electroencephalogram (EEG) Methods..."
            class="notes-input screen-only"
            @blur="saveEegMethods"
          ></textarea>
        </p>
        <!-- <p><strong>Electroencephalogram (EEG) Methods:</strong> This is a 20-minute, 21-channel EEG performed
                    with electrode placement according to the 10–20 international system. This includes a 1-lead EKG
                    which was monitored. Activations were performed per protocol. The patient was initially awake and
                    alert.</p> -->
      </section>

      <section class="section">
        <p class="print-only">
          <strong>EEG Description:</strong> {{ eegDescription }}
        </p>

        <p class="disable-block">
          <strong>EEG Description:</strong>
          <textarea
            v-model="eegDescription"
            rows="3"
            placeholder="Write EEG Description..."
            class="notes-input screen-only"
            @blur="saveEegDescription"
          ></textarea>
        </p>

        <!-- <p><strong>EEG Description:</strong> Background was symmetric. Posterior dominant rhythm was present. No
                    focal sharp waves, slow waves, or seizures were noted. The patient did achieve brief drowsiness. A
                    snapshot of the recording is attached. An in-depth analysis is available in the attached Ceregram
                    report.</p> -->
      </section>

      <section class="section">
        <p class="print-only">
          <strong>EEG Impression:</strong> {{ eegImpression }}
        </p>

        <p class="disable-block">
          <strong>EEG Impression:</strong>
          <textarea
            v-model="eegImpression"
            rows="3"
            placeholder="Write EEG Impression..."
            class="notes-input screen-only"
            @blur="saveEegImpression"
          ></textarea>
        </p>
        <!-- <p><strong>EEG Impression:</strong> This is a normal adult awake and drowsy electroencephalogram.
                    Clinical correlation is advised.</p> -->
      </section>

      <section class="section">
        <h2>Physician Notes:</h2>

        <!-- Visible on screen only -->
        <textarea
          v-model="physicianNotes"
          rows="5"
          placeholder="Write physician notes here..."
          class="notes-input screen-only"
          @blur="savePhysicianNotes"
        ></textarea>

        <!-- Visible in print only -->
        <p class="print-only">{{ physicianNotes }}</p>
      </section>

      <section class="section">
        <p>INTERPRETING PROVIDER</p>
        <!-- <p>Board Certified(ABPN), Neurology</p> -->
        <p class="print-only">{{ boardCertified }}</p>
        <textarea
          rows="1"
          class="notes-input screen-only"
          type="text"
          v-model="boardCertified"
          @blur="saveBoardCertified"
        ></textarea>
      </section>

      <section class="section eeg-section">
        <h2>Electroencephalography Report</h2>
        <div class="eeg-img">
          <img :src="patientData.report_url" alt="stander eeg" />
        </div>
      </section>
    </div>
  </div>
  <UserIDComponent v-if="!isLoading" />
</template>

<style lang="scss" scoped>
.report-container {
  padding-top: 100px;
  padding-bottom: 40px;
  background-color: #2d3552;
}
.report-body {
  background: #fff;
  padding: 2rem;
  border: 1px solid #ccc;
  max-width: 850px;
  margin: 0 auto;
  box-sizing: border-box;
}

.button-bar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background-color: #fff;
  z-index: 1000;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: space-around;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
}
.button-bar button:nth-of-type(1) {
  pointer-events: none;
  opacity: 0;
}

.button-bar > button {
  font-size: 1rem;
  width: fit-content;
}

.report-header {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 2rem;
  margin-bottom: 1.5rem;
}

.report-header h1 {
  font-size: 1.8rem;
  font-weight: bold;
  text-align: center;
  margin: 0;
}

/* ====== CONTENT BLOCKS ====== */
.section {
  margin-bottom: 1.5rem;
}

.section h2 {
  font-size: 1.2rem;
  margin: 1rem 0 0.5rem;
}

.section p {
  font-size: 1rem;
  line-height: 1.6;
  margin: 0.5rem 0;
}

/* ====== TEXTAREA AND CONDITIONAL RENDERING ====== */
textarea.notes-input {
  width: 100%;
  padding: 1rem;
  font-size: 1rem;
  border: 1px solid #aaa;
  border-radius: 5px;
  resize: vertical;
  margin-top: 0.5rem;
  box-sizing: border-box;
}

.screen-only {
  display: block;
}

.print-only {
  display: none;
}

.eeg-section {
  break-before: page;
  page-break-before: always;
  text-align: center;
}

.eeg-section h2 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

.eeg-img {
  page-break-inside: avoid;
  break-inside: avoid;
  display: block;
  margin-top: 2rem;
}

.eeg-img img {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 0 auto;
}

/* ====== PRINT OVERRIDES ====== */
@page {
  margin: 0 !important;
}
@media print {
  .logo {
    display: none !important;
  }
  .header-navbar {
    display: none !important;
  }
  .navbar-content {
    display: none !important;
  }
  .button-bar {
    display: none !important;
  }
  .screen-only {
    display: none !important;
  }
  .report-container {
    padding-top: 0px;
    background-color: transparent;
  }

  .disable-block {
    display: none;
  }

  .print-only {
    display: block !important;
    white-space: pre-wrap;
    /* padding: 1rem; */
    font-size: 1rem;
    /* border: 1px solid #ccc; */
    /* margin-top: 0.5rem; */
  }

  body {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
</style>

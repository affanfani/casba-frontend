<template>
  <div class="button-bar">
    <button class="button" onclick="window.history.back();">Back</button>
    <button class="button" onclick="window.print()">Print Report</button>
  </div>

  <div id="patient-report" class="capture">
    <div class="inner-report">
      <header>
        <div class="logo-bar">
          <img src="@/assets/patient_report/rightLogo.png" alt="Right Logo" />
          <!-- <img src="@/assets/patient_report/middleLogo.png" alt="Middle Logo" /> -->
          <div class="title">
            <p class="big">
              Evoked Potential Tomography<span class="tm-symbol">TM</span>
            </p>
            <p>Patient Report</p>
          </div>
          <img src="@/assets/patient_report/mainLogo.png" alt="Main Logo" />
        </div>
      </header>

      <div id="userID">USERID</div>

      <main>
        <div class="patient-personal-details">
          <div class="personal-details-tile">
            <h2>Name</h2>
            <p>{{ patientData.firstName }} {{ patientData.lastName }}</p>
          </div>
          <div class="personal-details-tile">
            <h2>ID</h2>
            <p>{{ patientData.patientId }}</p>
          </div>
          <div class="personal-details-tile">
            <h2>Sex</h2>
            <p>{{ patientData.sex }}</p>
          </div>
          <div class="personal-details-tile">
            <h2>DOB</h2>
            <p>{{ patientData.dob }} ({{ patientData.age }} years)</p>
          </div>
          <div class="personal-details-tile">
            <h2>Assessment Date (#)</h2>
            <p>{{ assessmentDate }} ({{ assessmentNumber }})</p>
          </div>
        </div>

        <div class="report">
          <div
            class="estimates"
            v-for="(estimateGroup, groupIndex) in estimateGroups"
            :key="groupIndex"
          >
            <div class="report-tile report-tile-header" v-if="groupIndex === 0">
              <h2 class="report-heading">Estimates</h2>
              <h2 class="dark-background">Endpoint</h2>
              <h2 class="dark-background">Estimate</h2>
              <h2 class="dark-background px-0">Variance</h2>
            </div>
            <div
              class="report-tile"
              :class="{ 'report-tile-without-heading': index > 0 }"
              v-for="(estimate, index) in estimateGroup"
              :key="estimate.id"
            >
              <p class="heading-italic" v-if="index === 0">
                {{ estimate.category }}
              </p>
              <div class="empty-div" v-else></div>
              <span
                class="white-background box-shadow h-full"
                v-html="estimate.endpoint"
              ></span>
              <div class="casba-slider-container box-shadow">
                <div
                  :id="`casba-slider-bigger-value-label-${estimate.id}`"
                  class="casba-slider-left-label"
                ></div>
                <div
                  :id="`casba-slider-${estimate.id}`"
                  class="casba-slider-svg-container"
                ></div>
              </div>
              <div class="white-background box-shadow h-full guage-wrapper">
                <div
                  :id="`gauge-container-${estimate.id}`"
                  class="gauge-container"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div class="insights content-cols">
          <div class="heading-with-text">
            <h2 class="report-heading">Insights</h2>
            <p class="cognitive-note text-italic">
              Insights based on estimates above.
            </p>
          </div>
          <div class="insight-cards chart-container box-shadow">
            <h3 class="mb-5">Overall Dementia Risk</h3>
            <svg id="hexagon-chart" preserveAspectRatio="xMidYMid meet"></svg>
          </div>
          <div class="insight-cards box-shadow">
            <h3>Amyloid PET</h3>
            <div class="graphic-report">
              <div>
                <img
                  src="@/assets/patient_report/petscan.png"
                  alt="Healthy Control"
                />
                Healthy Control
              </div>
              <div>
                <img
                  src="@/assets/patient_report/petscan.png"
                  alt="Subject Estimate"
                />
                Subject Estimate
              </div>
            </div>
          </div>
          <div class="insight-cards box-shadow col-span-2-1">
            <h3>MRI</h3>
            <div class="graphic-report">
              <div>
                <img
                  src="@/assets/patient_report/structure.png"
                  alt="Healthy Control"
                />
                Healthy Control
              </div>
              <div>
                <img
                  src="@/assets/patient_report/structure.png"
                  alt="Subject Estimate"
                />
                Subject Estimate
              </div>
            </div>
          </div>
        </div>

        <div class="insights content-cols" style="display: none">
          <div>
            <h3 class="report-heading">EEG Metrics</h3>
          </div>
          <div
            class="insight-cards"
            v-for="metric in eegMetrics"
            :key="metric.id"
          >
            <div class="eeg-header">
              <img src="@/assets/patient_report/eeg.png" alt="EEG" />
              <div>
                <h3>{{ metric.title.split(" Distribution")[0] }}</h3>
                <span class="eeg-index">
                  <h2>{{ metric.patientValue }}</h2>
                  <h5>/1.0</h5>
                </span>
              </div>
            </div>
            <div
              :class="`eeg-metrics-container-${metric.id}`"
              class="eeg-metrics-container"
            >
              <div
                :id="`eeg-metrics-title-${metric.id}`"
                class="eeg-metrics-title"
              ></div>
              <svg
                :id="`eeg-metrics-chart-${metric.id}`"
                class="eeg-metrics-chart"
              ></svg>
            </div>
          </div>
        </div>

        <div class="progression" style="display: none">
          <div class="heading-with-text">
            <h3 class="report-heading">Progression</h3>
            <p class="cognitive-note text-italic">
              Predicted values/ranges are estimated using current CASBA
              estimates and established scientific literature.
            </p>
          </div>
          <div class="insight-cards">
            <div class="progression-amyloid-container">
              <svg
                id="progression-amyloid-chart"
                preserveAspectRatio="xMidYMid meet"
              ></svg>
            </div>
          </div>
          <div class="insight-cards">
            <div class="progression-csf-container">
              <svg
                id="progression-csf-chart"
                preserveAspectRatio="xMidYMid meet"
              ></svg>
            </div>
          </div>
        </div>

        <div class="bottom-boxes">
          <div class="bottom-col-1">
            <div class="signal-quality">
              <h2>Signal Quality</h2>
              <div class="graph-container box-shadow">
                <svg id="plot" height="20"></svg>
                <div class="details">
                  <div class="text">
                    <div>
                      <strong>Quality:</strong>
                      {{ signalQuality.trialPreservation }}
                    </div>
                    <div>
                      <strong>Minimum Required:</strong>
                      {{ signalQuality.acceptableRange }}
                    </div>
                  </div>
                  <div class="legend">
                    <div class="legend-item">
                      <span>{{ signalQuality.usableLabel }}</span>
                      <span class="legend-color usable"></span>
                    </div>
                    <div class="legend-item">
                      <span>{{ signalQuality.droppedLabel }}</span>
                      <span class="legend-color dropped"></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="bottom-containers">
              <h2>Summary</h2>
              <p>
                All estimates are in abnormal ranges, with many estimated to be
                at severe levels.
              </p>
            </div>
          </div>
          <div class="bottom-col-2">
            <div class="bottom-containers">
              <h2>Physician Notes</h2>
              <textarea
                placeholder="Add any notes here"
                class="physician-notes"
                v-model="physicianNotes"
                rows="2"
                @blur="saveNotes"
              ></textarea>
            </div>
            <div class="bottom-containers signature-containers">
              <h2>Physician Signature</h2>
              <div class="signature-area"></div>
            </div>
          </div>
        </div>
      </main>

      <footer></footer>
    </div>
  </div>
</template>

<style>
#patient-report {
  margin-top: 50px;
  padding: 20px 10px !important;
  background-color: rgb(115, 125, 184);
}
#patient-report svg {
  overflow: visible !important;
}

#patient-report .inner-report {
  border: 1px black solid;
  background: rgb(249, 249, 249);
  max-width: 1000px;
  margin: auto;
  padding: 20px;
  padding-bottom: 60px;
}
h2 {
  font-size: 16px;
}
p.cognitive-note {
  font-size: 10px;
}
.logo-bar img:nth-of-type(2) {
  max-height: 60px;
}
.logo-bar img:nth-of-type(1) {
  max-height: 70px;
}
.box-shadow {
  box-shadow: 1px 1px 10px rgba(0, 0, 0, 0.1), 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 4px;
}
svg.gauge-chart {
  display: none !important;
}
body {
  margin: 0 !important;
  padding: 0 !important;
}
textarea {
  padding: 5px;
}
.title {
  text-align: center;
  font-weight: bold;
}
.title .big {
  font-size: 24px;
}
.tm-symbol {
  font-size: 14px; /* Smaller size for the TM */
  vertical-align: super; /* Positions the TM symbol above the text */
  font-weight: normal;
  color: #000; /* You can customize the color of the TM symbol */
}

@media print {
  .button-bar {
    display: none !important;
  }
  @page {
    size: A4 portrait;
    margin: 10mm; /* Reduce margins */
  }
  #patient-report {
    zoom: 0.6; /* Zoom out to fit the content */
    padding: 0;
    margin: 0;
    overflow: hidden; /* Prevent overflow */
    height: auto; /* Auto adjust height */
    max-height: 95%; /* Prevent content from overflowing to next page */
    page-break-before: auto;
    page-break-after: auto;
    page-break-inside: avoid;
    background-color: white;
  }
  #patient-report .inner-report {
    border: initial;
  }
  * {
    page-break-before: auto;
    page-break-after: auto;
    page-break-inside: avoid;
  }
  svg {
    max-width: 100%;
    height: auto;
  }
  body {
    margin: 0;
    padding: 0;
    max-height: 100vh; /* Force body to fit within the viewport height */
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
  .clearfix {
    display: block;
    clear: both;
  }
  .no-break {
    page-break-before: avoid;
    page-break-after: avoid;
    page-break-inside: avoid;
  }
  html,
  body {
    margin: 0;
    padding: 0;
    height: 100%; /* Ensure the document uses full height */
    width: 100%; /* Ensure the document uses full width */
    overflow: hidden; /* Hide overflow to ensure no content spills onto the next page */
  }
}

#userID {
  color: rgba(240, 240, 240, 0.1);
}
.button-bar {
  position: fixed; /* Fix the element to the page */
  top: 0; /* Position it at the top */
  left: 0; /* Align it to the left */
  width: 100%; /* Make it span the full width of the screen */
  background-color: #fff; /* Optional: background color */
  z-index: 1000; /* Ensure it stays above other content */
  padding: 0px 0px; /* Optional: space around the button bar */
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.4); /* Soft shadow */
  display: flex;
  gap: 10px; /* Optional: adds space between the buttons */
}
.button {
  margin: auto;
  width: 180px;
  text-decoration: none;
  background-image: linear-gradient(#fe118e, #d5378b);
  border: transparent;
  border-radius: 4px;
  box-sizing: border-box;
  color: #ffffff;
  cursor: pointer;
  direction: ltr;
  display: block;
  font-family: "SF Pro Text", "SF Pro Icons", "AOS Icons", "Helvetica Neue",
    Helvetica, Arial, sans-serif;
  font-weight: 400;
  letter-spacing: -0.022em;
  line-height: 1.47059;
  min-width: 30px;
  overflow: visible;
  padding: 4px 15px;
  text-align: center;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  white-space: nowrap;
  margin: 10px auto;
}
.button:disabled {
  cursor: default;
  opacity: 0.3;
}
.button:hover {
  background-image: linear-gradient(#fc52ad, #d9559c);
  text-decoration: none;
}
.button:active {
  background-image: linear-gradient(#bc0466, #b1216e);
  outline: none;
}
.button:focus {
  box-shadow: rgba(131, 192, 253, 0.5) 0 0 0 3px;
  outline: none;
}
.capture {
  padding: 50px;
  max-width: 1920px;
  margin: 0 auto;
  color: #5c5e5e;
  font-family: Verdana, Geneva, Tahoma, sans-serif;
}
h3 {
  font-size: 16px;
}
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
.h-full {
  height: 100%;
}
.heading-italic {
  font-style: italic;
  font-weight: 400;
  font-size: 20px;
}
.text-italic {
  font-size: 16px;
  font-style: italic;
}
h5 {
  font-weight: 700;
  font-size: 20px;
}
.logo-bar {
  display: flex;
  justify-content: space-between;
}
.logo-bar img {
  width: 200px;
}
.heading-with-text {
  height: 100%;
  max-width: 600px;
  width: 100%;
  gap: 10px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.report-main-heading {
  font-size: 22px;
}
.patient-personal-details {
  background-color: #f9f9f9;
  padding: 10px 20px;
  margin: 0 0 40px 0px;
  display: flex;
  justify-content: space-between;
  flex-direction: row;
  align-items: flex-start;
  border-radius: 4px;
  gap: 5px;
  border: 1px solid #d1d1d1; /* Soft gray border */
}
.personal-details-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.personal-details-tile p {
  font-size: 20px;
  margin: 0;
}
.personal-details-tile h2 {
  margin-bottom: 12px;
  font-size: 20px;
}
.report {
  padding: 0px 20px;
  background-color: #f9f9f9;
  margin-top: 0px;
  border-radius: 4px;
}
.insights {
  padding: 0px 20px;
  display: grid;
  grid-template-columns: 0.5fr 1fr 1fr 1fr;
  gap: 20px;
  background-color: #f9f9f9;
  border-radius: 4px;
}
.progression {
  padding: 40px 50px;
  display: grid;
  grid-template-columns: 0.5fr 1.5fr 1.5fr;
  gap: 20px;
  background-color: #f9f9f9;
  margin-top: 40px;
  border-radius: 4px;
}
h2.px-0 {
  padding-left: 0;
  padding-right: 0;
}
.insight-cards {
  padding: 15px;
  border-radius: 4px;
  background-color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
}
.report-tile {
  display: grid;
  grid-template-columns: 15% 22% 45% 12%;
  justify-content: space-between;
  gap: 20px;
}
.estimates {
  display: grid;
  gap: 25px;
  border-bottom: 1px solid #d1d3d1;
  margin-bottom: 20px;
  padding-bottom: 20px;
}
.estimates:last-child {
  border: none;
}
.dark-background {
  background-color: #5c5e5e;
  color: #fff;
  text-align: center;
  padding: 12px 20px;
  border-radius: 4px;
  margin: 0;
}
.white-background {
  background-color: #fff;
  color: #5c5e5e;
  text-align: center;
  border-radius: 4px;
  margin: 0;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.white-background.guage-wrapper {
  width: 100%;
}
.cognitive-note {
  width: 100%;
  max-width: 90%;
  text-align: right;
}
.bottom-boxes {
  padding: 0 20px;
  margin-top: 40px;
  display: flex;
  gap: 25px;
  flex-direction: row;
}
.bottom-col-1,
.bottom-col-2 {
  display: flex;
  flex-direction: column;
  gap: 25px;
  width: 50%;
}
.bottom-containers {
  background-color: #f9f9f9;
  border-radius: 4px;
}
.bottom-containers {
  height: 100%;
}
.signature-containers {
  display: flex;
  border-radius: 4px;
  width: 100%;
  justify-content: flex-start;
  height: 100%;
}
.physician-notes {
  background-color: transparent;
  height: 100%;
  font-size: 16px;
  font-family: Verdana, Geneva, Tahoma, sans-serif;
  color: #5f5f5f;
  resize: none;
  width: 100%;
  height: 110px;
}
.signature {
  font-style: italic;
  font-weight: 400;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  display: block;
}
.signature-area {
  border-bottom: 1px solid #5f5f5f;
  flex: 1;
}
.casba-slider-container {
  width: 100%;
  padding: 0px 20px;
  background: white;
  border-radius: 4px;
  display: flex;
  align-items: center;
}
.casba-slider-left-label {
  font-size: 18px;
  font-weight: bold;
  margin-right: 10px;
}
.casba-slider-svg-container {
  flex-grow: 1;
}
.chart-container {
  background: white;
  border-radius: 4px;
  width: 100%;
  max-height: 260px;
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
}
.graphic-report {
  display: flex;
}
.graphic-report div {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.graphic-report > div {
  font-size: 14px;
  font-weight: bold;
}
.graphic-report > div:nth-of-type(1) {
  font-size: 14px;
  font-weight: initial;
}
.graphic-report img {
  width: 100%;
  max-width: 100%;
}
.progression-amyloid-container,
.progression-csf-container {
  background: white;
  border-radius: 10px;
  aspect-ratio: 3/2;
  width: 100%;
}
.progression-amyloid-container svg,
.progression-csf-container svg {
  height: 100%;
  width: 100%;
}
.eeg-metrics-container {
  width: 90%;
  max-width: 600px;
  aspect-ratio: 1.6;
  background: white;
  padding: 15px;
  border-radius: 10px;
}
.eeg-metrics-title {
  text-align: center;
  font-weight: bold;
  font-size: 8px;
}
.eeg-metrics-chart {
  width: 100%;
  height: 100%;
}
.eeg-header {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
}
.eeg-header h3 {
  font-size: 16px;
}
.eeg-index h2,
.eeg-index h5 {
  display: inline;
  font-weight: 400;
}
.eeg-index h2 {
  color: #003366;
  font-size: 18px;
}
.eeg-index h5 {
  font-size: 14px;
}
.graph-container {
  background: white;
  border-radius: 4px;
  padding: 10px 20px;
  display: grid;
  grid-template-columns: 0px 0p;
  width: 100%;
}
.details {
  margin-top: 20px;
  text-align: left;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.details .text {
  font-size: 14px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.legend {
  display: flex;
  flex-direction: column;
  align-items: end;
  gap: 3px;
  font-weight: 600;
}
.legend-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: initial;
}
.legend-color {
  width: 15px;
  height: 15px;
  display: inline-block;
  margin-left: 5px;
  border-radius: 50%;
}
.legend-color.usable {
  background-color: #93f0dd;
}
.legend-color.dropped {
  background-color: #e8268e;
}
/* Add remaining styles as needed */
</style>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import * as d3 from "d3";
import entireData from "@/assets/patient_report/entire-data.json";
import { generateClient } from "aws-amplify/api";
import { getCasbaSubjectAssessment } from "@/graphql/queries";

const route = useRoute();
const patientData = ref({
  patientId: "",
  lastName: "",
  firstName: "",
  age: 0,
  dob: "",
  sex: "",
});
const assessmentDate = ref("");
const physicianNotes = ref("");
const assessmentNumber = ref(1);
const client = generateClient();

const casbaEstimates = ref([]);
const estimateGroups = ref([
  [{ id: 1, endpoint: "Dementia Rating Scale", category: "" }],
  [
    {
      id: 2,
      endpoint: "Amyloid-β PET<sub>SUVR</sub>",
      category: "Physiological",
    },
    { id: 3, endpoint: "Aβ<sub>42</sub> / Aβ<sub>40</sub> CSF", category: "" },
    {
      id: 4,
      endpoint: "p-Tau<sub>181</sub> CSF<sub>pg/mL</sub>",
      category: "",
    },
  ],
  [
    { id: 5, endpoint: "FCSRT Free Recall", category: "Cognitive" },
    { id: 6, endpoint: "CERAD Total Score", category: "" },
    { id: 7, endpoint: "MMSE", category: "" },
  ],
]);
const dementiaRisk = ref(entireData.dementia_risk.hexagons);
const gauges = ref(entireData.gauges);
const progressionAmyloid = ref(entireData.progression_amyloid);
const progressionAmyloidProjection = ref(
  entireData.progression_amyloid_projection
);
const signalQuality = ref(entireData.signal_quality.labels);
const signalQualityData = ref(entireData.signal_quality.trialData);
const eegMetrics = ref(entireData.eeg_metrics);

onMounted(async () => {
  // // Assuming patient data is passed via route query or state; fallback to static
  //   const { patientId, lastName, firstName, age, dob, sex, date } = route.query;
  //     patientData.value = {
  //       patientId: patientId || "G3456-00342",
  //       lastName: lastName || "Wilber",
  //       firstName: firstName || "Anita",
  //       age: parseInt(age) || calculateAge(dob || "1945-01-06"),
  //       dob: dob || "1945-01-06",
  //       sex: sex || "Female"
  //     };
  //   assessmentDate.value = date || "2022-07-05";
  //   console.log('Patient Data:', patientData.value);

  try {
    const assessmentId = route.params.id;
    const response = await client.graphql({
      query: getCasbaSubjectAssessment,
      variables: { id: assessmentId },
    });
    const assessment = response.data.getCasbaSubjectAssessment;
    patientData.value = {
      patientId: assessment.subject_id,
      lastName: assessment.subject_last_name,
      firstName: assessment.subject_first_name,
      age: calculateAge(assessment.subject_dob),
      dob: assessment.subject_dob,
      sex: assessment.subject_sex,
      amyloid_beta: assessment.amyloid_prediction,
    };
    assessmentDate.value = assessment.assessment_date;

    // Load physician notes from Local Storage
    const storedNotes = localStorage.getItem(`physicianNotes_${assessmentId}`);
    physicianNotes.value = storedNotes || "";

    // Populate casbaEstimates with static data
    casbaEstimates.value = entireData.casba_estimate;

    estimateGroups.value.forEach((group) => {
      group.forEach((estimate) => {
        const data = casbaEstimates.value.find((e) => e.id === estimate.id);
        if (data) {
          estimate.min = data.min;
          estimate.max = data.max;
          estimate.gradient = data.gradient;
          estimate.biggerMarkerValue =
            estimate.id === 2
              ? patientData.value.amyloid_beta
              : data.biggerMarkerValue;
          console.log(
            `biggerMarkerValue for id ${estimate.id}:`,
            estimate.biggerMarkerValue
          );
          estimate.smallerMarkerValue = data.smallerMarkerValue;
        }
      });
    });

    console.log("Updated estimateGroups:", estimateGroups.value);

    initializeSliders();
    initializeGauges();
    drawDementiaRiskChart();
    renderAmyloidGraph();
    renderAmyloidProjectionGraph();
    drawSignalQualityGraph();
    renderEEGCharts();
  } catch (err) {
    console.error("Error fetching assessment:", err);
    // Fallback to static data if DynamoDB fails
    patientData.value = {
      patientId: "G3456-00342",
      lastName: "Wilber",
      firstName: "Anita",
      age: calculateAge("1945-01-06"),
      dob: "1945-01-06",
      sex: "Female",
    };
    assessmentDate.value = "2022-07-05";
    physicianNotes.value =
      localStorage.getItem(`physicianNotes_${route.params.id}`) || "";
  }
});

const calculateAge = (dob) => {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
};

const saveNotes = () => {
  const assessmentId = route.params.id;
  localStorage.setItem(`physicianNotes_${assessmentId}`, physicianNotes.value);
  console.log("Saved Physician Notes:", physicianNotes.value);
};

function initializeSliders() {
  casbaEstimates.value.forEach((jsonData) => {
    const { id } = jsonData;
    document.getElementById(`casba-slider-bigger-value-label-${id}`).innerText =
      jsonData.biggerMarkerValue || "";
    const container = document.querySelector(`#casba-slider-${id}`);
    const containerWidth = container.getBoundingClientRect().width;
    createSlider(containerWidth, id, jsonData);
  });
}

function createSlider(containerWidth, id, jsonData) {
  d3.select(`#casba-slider-${id}`).html("");
  const width = containerWidth;
  const height = 50;
  const margin = { top: 20, right: 20, bottom: 20, left: 20 };

  const svg = d3
    .select(`#casba-slider-${id}`)
    .append("svg")
    .attr("width", width)
    .attr("height", height);

  const sliderGroup = svg
    .append("g")
    .attr("transform", `translate(${margin.left}, ${height / 2 - 5})`);

  const gradient = svg
    .append("defs")
    .append("linearGradient")
    .attr("id", "casba-slider-gradient")
    .attr("x1", "0%")
    .attr("x2", "100%")
    .attr("y1", "0%")
    .attr("y2", "0%");

  jsonData.gradient.forEach((g) => {
    gradient.append("stop").attr("offset", g.stop).attr("stop-color", g.color);
  });

  const xScale = d3
    .scaleLinear()
    .domain([jsonData.min, jsonData.max])
    .range([0, width - margin.left - margin.right]);

  sliderGroup
    .append("rect")
    .attr("x", 0)
    .attr("y", -5)
    .attr("width", width - margin.left - margin.right)
    .attr("height", 10)
    .attr("rx", 5)
    .attr("ry", 5)
    .style("fill", "url(#casba-slider-gradient)");

  sliderGroup
    .selectAll("text")
    .data([jsonData.min, jsonData.max])
    .enter()
    .append("text")
    .attr("class", "casba-slider-label")
    .attr("x", (d) => xScale(d))
    .attr("y", 25)
    .text((d) => d);

  sliderGroup
    .append("line")
    .attr("x1", xScale(jsonData.smallerMarkerValue))
    .attr("x2", xScale(jsonData.smallerMarkerValue))
    .attr("y1", -4)
    .attr("y2", 4)
    .attr("stroke", "#5e5e5e")
    .attr("stroke-width", 3)
    .attr("stroke-linecap", "round");

  sliderGroup
    .append("text")
    .attr("class", "casba-slider-label")
    .attr("x", xScale(jsonData.smallerMarkerValue))
    .attr("y", 25)
    .text(jsonData.smallerMarkerValue);

  sliderGroup
    .append("line")
    .attr("x1", xScale(jsonData.biggerMarkerValue))
    .attr("x2", xScale(jsonData.biggerMarkerValue))
    .attr("y1", -10)
    .attr("y2", 10)
    .attr("stroke", "#5e5e5e")
    .attr("stroke-width", 5)
    .attr("stroke-linecap", "round");
}

function initializeGauges() {
  gauges.value.forEach((gauge, index) => {
    const gaugeContainer = d3.select(`#gauge-container-${index + 1}`);
    // const mappedValue = gaugeMapValue(gauge.value, -0.3, 1.3);

    const wrapper = gaugeContainer.append("div").attr("class", "gauge-wrapper");
    wrapper
      .append("div")
      .attr("class", "gauge-value-display")
      .text("± " + gauge.value.toFixed(1));
    // wrapper.append("div").attr("class", "gauge-value-display").text(gauge.value);

    // const svg = wrapper.append("svg").attr("class", "gauge-chart").attr("width", "20px");
    // const gradientId = `gauge-gradient-${index}`;
    // gaugeCreateGradient(svg, gradientId);

    // const gaugeChart = new GaugeChart({
    //   svg,
    //   outerRadius: 10,
    //   innerRadius: 7,
    //   gradientId
    // });

    // gaugeChart.render();
    // gaugeChart.animateTo(mappedValue);
  });
}

function drawDementiaRiskChart() {
  const container = document.querySelector(".chart-container");
  const svg = d3.select("#hexagon-chart");
  const containerWidth = container.offsetWidth;
  const containerHeight = container.offsetHeight;

  svg
    .attr("viewBox", `0 0 ${containerWidth * 2} ${containerHeight * 2}`)
    .selectAll("*")
    .remove();

  const defs = svg.append("defs");
  const filter = defs
    .append("filter")
    .attr("id", "shadow")
    .attr("x", "-50%")
    .attr("y", "-50%")
    .attr("width", "200%")
    .attr("height", "200%");
  filter
    .append("feDropShadow")
    .attr("dx", "0")
    .attr("dy", "2")
    .attr("stdDeviation", "2")
    .attr("flood-color", "#000")
    .attr("flood-opacity", "0.2");

  const hexagonWidth = containerHeight * 0.4;
  const hexagonHeight = hexagonWidth * 1.2;
  const offsetX = hexagonHeight * 0.7;
  const offsetY = hexagonHeight * 0.7;

  const chartGroup = svg
    .append("g")
    .attr(
      "transform",
      `translate(${hexagonWidth / 0.3}, ${hexagonHeight / 2})`
    );

  chartGroup
    .selectAll(".hexagon-group")
    .data(dementiaRisk.value)
    .enter()
    .append("g")
    .attr("class", "hexagon-group")
    .attr(
      "transform",
      (d, i) => `translate(${i * -offsetX + 80}, ${i * offsetY + 0})`
    )
    .each(function (d) {
      const group = d3.select(this);
      group
        .append("polygon")
        .attr(
          "points",
          [
            [0, -hexagonHeight / 2],
            [hexagonWidth / 2, -hexagonHeight / 4],
            [hexagonWidth / 2, hexagonHeight / 4],
            [0, hexagonHeight / 2],
            [-hexagonWidth / 2, hexagonHeight / 4],
            [-hexagonWidth / 2, -hexagonHeight / 4],
          ]
            .map((point) => point.join(","))
            .join(" ")
        )
        .attr("fill", d.color)
        .attr("filter", "url(#shadow)");

      group
        .append("text")
        .text(d.value)
        .attr("text-anchor", "middle")
        .attr("dy", "0.35em")
        .attr("fill", d.textColor)
        .style("font-size", `${hexagonWidth * 0.25}px`)
        .style("font-weight", d.isBold ? "bold" : "normal");

      group
        .append("text")
        .text(d.label)
        .attr("x", hexagonWidth / 2 + 10)
        .attr("y", 5)
        .attr("text-anchor", "start")
        .attr("fill", "#646464")
        .style("font-size", `${hexagonWidth * 0.23}px`)
        .style("font-weight", d.isBold ? "bold" : "normal");
    });
}

function renderAmyloidGraph() {
  const container = d3.select(".progression-amyloid-container");
  const containerWidth = parseInt(container.style("width"));
  const containerHeight = parseInt(container.style("height"));

  const margin = { top: 50, right: 50, bottom: 60, left: 90 };
  const width = containerWidth - margin.left - margin.right;
  const height = containerHeight - margin.top - margin.bottom;

  const svg = d3
    .select("#progression-amyloid-chart")
    .attr("viewBox", `0 0 ${containerWidth} ${containerHeight}`)
    .html("");

  const plotArea = svg
    .append("g")
    .attr("transform", `translate(${margin.left}, ${margin.top})`);

  const xScale = d3
    .scaleLinear()
    .domain([
      progressionAmyloid.value.xTicks[0].value - 1,
      progressionAmyloid.value.xTicks[
        progressionAmyloid.value.xTicks.length - 1
      ].value,
    ])
    .range([0, width]);

  const yScale = d3
    .scaleLinear()
    .domain([
      progressionAmyloid.value.yTicks[0],
      progressionAmyloid.value.yTicks[
        progressionAmyloid.value.yTicks.length - 1
      ],
    ])
    .range([height, 0]);

  const xAxis = d3
    .axisBottom(xScale)
    .tickValues(progressionAmyloid.value.xTicks.map((d) => d.value))
    .tickFormat(
      (d) =>
        progressionAmyloid.value.xTicks.find((tick) => tick.value === d).label
    );

  plotArea
    .append("g")
    .attr("class", "progression-amyloid-x-axis")
    .attr("transform", `translate(0, ${height})`)
    .call(xAxis);

  const yAxis = d3.axisLeft(yScale).tickValues(progressionAmyloid.value.yTicks);
  plotArea
    .append("g")
    .attr("class", "progression-amyloid-y-axis")
    .call(yAxis)
    .selectAll(".tick text")
    .attr("transform", "translate(-20, 0)");

  plotArea.selectAll(".tick line").attr("display", "none");

  plotArea
    .selectAll("line.progression-amyloid-grid-line")
    .data(progressionAmyloid.value.xTicks.map((d) => d.value))
    .enter()
    .append("line")
    .attr("class", "progression-amyloid-grid-line")
    .attr("x1", (d) => xScale(d))
    .attr("x2", (d) => xScale(d))
    .attr("y1", 0)
    .attr("y2", height)
    .attr("stroke", "black")
    .attr("stroke-dasharray", "2,2");

  const defs = svg.append("defs");
  const gradient = defs
    .append("linearGradient")
    .attr("id", "progression-amyloid-gradient")
    .attr("x1", "0%")
    .attr("x2", "0%")
    .attr("y1", "0%")
    .attr("y2", "100%");

  progressionAmyloid.value.gradientColors.forEach((color) => {
    gradient
      .append("stop")
      .attr("offset", color.offset)
      .attr("stop-color", color.color);
  });

  plotArea
    .append("rect")
    .attr("x", xScale(1) - 20)
    .attr("width", 15)
    .attr("y", 0)
    .attr("height", height)
    .attr("fill", "url(#progression-amyloid-gradient)");

  const line = d3
    .line()
    .x((d) => xScale(d.x))
    .y((d) => yScale(d.y));

  plotArea
    .append("path")
    .datum(progressionAmyloid.value.dataPoints)
    .attr("d", line)
    .attr("fill", "none")
    .attr("stroke", "rgb(213, 0, 143)")
    .attr("stroke-width", 2);

  plotArea
    .selectAll(".progression-amyloid-dot")
    .data(progressionAmyloid.value.dataPoints)
    .enter()
    .append("circle")
    .attr("class", "progression-amyloid-dot")
    .attr("cx", (d) => xScale(d.x))
    .attr("cy", (d) => yScale(d.y))
    .attr("r", 5)
    .attr("fill", "rgb(213, 0, 143)");

  svg
    .append("text")
    .attr("x", width / 2 + margin.left)
    .attr("y", margin.top / 2)
    .attr("text-anchor", "middle")
    .style("font-size", "16px")
    .text("Amyloid-β PET");

  svg
    .append("text")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2 - margin.top)
    .attr("y", margin.left / 2 - 20)
    .style("text-anchor", "middle")
    .style("font-size", "8x")
    .text("SUVR");

  svg
    .append("text")
    .attr("x", width / 2 + margin.left)
    .attr("y", containerHeight - margin.bottom / 4)
    .attr("text-anchor", "middle")
    .style("font-size", "14px")
    .text("Time");
}

function renderAmyloidProjectionGraph() {
  const container = d3.select(".progression-csf-container");
  const containerWidth = parseInt(container.style("width"));
  const containerHeight = parseInt(container.style("height"));

  const margin = { top: 50, right: 50, bottom: 60, left: 90 };
  const width = containerWidth - margin.left - margin.right;
  const height = containerHeight - margin.top - margin.bottom;

  const svg = d3
    .select("#progression-csf-chart")
    .attr("viewBox", `0 0 ${containerWidth} ${containerHeight}`)
    .html("");

  const plotArea = svg
    .append("g")
    .attr("transform", `translate(${margin.left}, ${margin.top})`);

  const xScale = d3
    .scaleLinear()
    .domain([
      progressionAmyloidProjection.value.xTicks[0].value - 1,
      progressionAmyloidProjection.value.xTicks[
        progressionAmyloidProjection.value.xTicks.length - 1
      ].value,
    ])
    .range([0, width]);

  const yScale = d3
    .scaleLinear()
    .domain([
      progressionAmyloidProjection.value.yTicks[0],
      progressionAmyloidProjection.value.yTicks[
        progressionAmyloidProjection.value.yTicks.length - 1
      ],
    ])
    .range([height, 0]);

  const area = d3
    .area()
    .x((d) => xScale(d.x))
    .y0((d) => yScale(d.y1))
    .y1((d) => yScale(d.y2));

  plotArea
    .append("path")
    .datum(progressionAmyloidProjection.value.dataPoints)
    .attr("d", area)
    .attr("fill", "rgba(149, 241, 220, 0.3)")
    .attr("stroke", "none");

  const xAxis = d3
    .axisBottom(xScale)
    .tickValues(progressionAmyloidProjection.value.xTicks.map((d) => d.value))
    .tickFormat(
      (d) =>
        progressionAmyloidProjection.value.xTicks.find(
          (tick) => tick.value === d
        ).label
    );

  plotArea
    .append("g")
    .attr("class", "progression-csf-x-axis")
    .attr("transform", `translate(0, ${height})`)
    .call(xAxis);

  const yAxis = d3
    .axisLeft(yScale)
    .tickValues(progressionAmyloidProjection.value.yTicks);
  plotArea
    .append("g")
    .attr("class", "progression-csf-y-axis")
    .call(yAxis)
    .selectAll(".tick text")
    .attr("transform", "translate(-20, 0)");

  plotArea.selectAll(".tick line").attr("display", "none");

  plotArea
    .selectAll("line.progression-csf-grid-line")
    .data(progressionAmyloidProjection.value.xTicks.map((d) => d.value))
    .enter()
    .append("line")
    .attr("class", "progression-csf-grid-line")
    .attr("x1", (d) => xScale(d))
    .attr("x2", (d) => xScale(d))
    .attr("y1", 0)
    .attr("y2", height)
    .attr("stroke", "black")
    .attr("stroke-dasharray", "2,2");

  const defs = svg.append("defs");
  const gradient = defs
    .append("linearGradient")
    .attr("id", "progression-csf-gradient")
    .attr("x1", "0%")
    .attr("x2", "0%")
    .attr("y1", "0%")
    .attr("y2", "100%");

  progressionAmyloidProjection.value.gradientColors.forEach((color) => {
    gradient
      .append("stop")
      .attr("offset", color.offset)
      .attr("stop-color", color.color);
  });

  plotArea
    .append("rect")
    .attr("x", xScale(1) - 20)
    .attr("width", 15)
    .attr("y", 0)
    .attr("height", height)
    .attr("fill", "url(#progression-csf-gradient)");

  const line = d3
    .line()
    .x((d) => xScale(d.x))
    .y((d) => yScale(d.y));

  plotArea
    .append("path")
    .datum(progressionAmyloidProjection.value.dataPoints)
    .attr("d", line)
    .attr("fill", "none")
    .attr("stroke", "rgb(213, 0, 143)")
    .attr("stroke-width", 2);

  plotArea
    .selectAll(".progression-csf-dot")
    .data(progressionAmyloidProjection.value.dataPoints)
    .enter()
    .append("circle")
    .attr("class", "progression-csf-dot")
    .attr("cx", (d) => xScale(d.x))
    .attr("cy", (d) => yScale(d.y))
    .attr("r", 5)
    .attr("fill", "rgb(213, 0, 143)");

  svg
    .append("text")
    .attr("x", width / 2 + margin.left)
    .attr("y", margin.top / 2)
    .attr("text-anchor", "middle")
    .style("font-size", "16px")
    .text("p-Tau CSF");

  svg
    .append("text")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2 - margin.top)
    .attr("y", margin.left / 2 - 20)
    .style("text-anchor", "middle")
    .style("font-size", "14px")
    .text("pg/mL");

  svg
    .append("text")
    .attr("x", width / 2 + margin.left)
    .attr("y", containerHeight - margin.bottom / 4)
    .attr("text-anchor", "middle")
    .style("font-size", "14px")
    .text("Time");
}

function drawSignalQualityGraph() {
  const usableTrials = signalQualityData.value.usableTrials;
  const droppedTrials = signalQualityData.value.droppedTrials;
  const totalTrials = usableTrials + droppedTrials;

  const colors = [
    ...Array(usableTrials).fill("#93f0dd"),
    ...Array(droppedTrials).fill("#e8268e"),
  ];

  const svg = d3.select("#plot");
  const svgWidth =
    document.querySelector("#plot").parentElement.offsetWidth - 30;
  const svgHeight = +svg.attr("height");
  svg.attr("width", svgWidth);

  const barWidth = svgWidth / totalTrials;

  svg
    .selectAll("rect")
    .data(colors)
    .enter()
    .append("rect")
    .attr("x", (_, i) => i * barWidth - 5)
    .attr("y", 0)
    .attr("width", barWidth - 1)
    .attr("height", svgHeight)
    .attr("fill", (d) => d);
}

function renderEEGCharts() {
  eegMetrics.value.forEach((metricData) => {
    const { title, patientValue, bins, data, id } = metricData;
    document.getElementById(`eeg-metrics-title-${id}`).innerText = title;

    const container = document.querySelector(`.eeg-metrics-container-${id}`);
    const svg = d3.select(`#eeg-metrics-chart-${id}`);
    const width = container.offsetWidth;
    const height = container.offsetHeight;
    const margin = { top: 5, right: 10, bottom: 20, left: 10 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    svg.selectAll("*").remove();
    const chartGroup = svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleLinear().domain([0, 1]).range([0, innerWidth]);

    const histogram = d3
      .bin()
      .domain(xScale.domain())
      .thresholds(xScale.ticks(bins))(data);

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(histogram, (d) => d.length)])
      .nice()
      .range([innerHeight, 0]);

    chartGroup
      .selectAll(`.eeg-metrics-bar-${id}`)
      .data(histogram)
      .enter()
      .append("rect")
      .attr("class", `eeg-metrics-bar-${id}`)
      .attr("x", (d) => xScale(d.x0))
      .attr("y", (d) => yScale(d.length))
      .attr("width", (d) => xScale(d.x1) - xScale(d.x0) - 1)
      .attr("height", (d) => innerHeight - yScale(d.length))
      .attr("fill", "#d3d3d3");

    const kernelDensityEstimator = (kernel, xValues) => (sample) =>
      xValues.map((x) => [x, d3.mean(sample, (v) => kernel(x - v))]);

    const kernelEpanechnikov = (k) => (v) =>
      Math.abs((v /= k)) <= 1 ? (0.75 * (1 - v * v)) / k : 0;

    const kde = kernelDensityEstimator(
      kernelEpanechnikov(0.1),
      xScale.ticks(40)
    )(data);
    const kdeScalingFactor =
      d3.max(histogram, (d) => d.length) / d3.max(kde, (d) => d[1]);

    const line = d3
      .line()
      .curve(d3.curveBasis)
      .x((d) => xScale(d[0]))
      .y((d) => yScale(d[1] * kdeScalingFactor));

    chartGroup
      .append("path")
      .datum(kde)
      .attr("class", `eeg-metrics-kde-line-${id}`)
      .attr("fill", "none")
      .attr("stroke", "#5e3c99")
      .attr("stroke-width", 2)
      .attr("d", line);

    chartGroup
      .append("line")
      .attr("class", `eeg-metrics-patient-line-${id}`)
      .attr("x1", xScale(patientValue))
      .attr("x2", xScale(patientValue))
      .attr("y1", 0)
      .attr("y2", innerHeight)
      .attr("stroke", "#e63e99")
      .attr("stroke-dasharray", "4,4")
      .attr("stroke-width", 2);

    chartGroup
      .append("text")
      .attr("class", `eeg-metrics-patient-label-${id}`)
      .attr("x", xScale(patientValue) + 5)
      .attr("y", yScale(0) - 10)
      .attr("fill", "#e63e99")
      .style("font-size", "12px")
      .text("Patient Value");

    chartGroup
      .append("g")
      .attr("class", `eeg-metrics-x-axis-${id}`)
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale));

    chartGroup
      .append("g")
      .attr("class", `eeg-metrics-y-axis-${id}`)
      .call(d3.axisLeft(yScale));
  });
}

// Gauge utilities
// const gaugePercentToDegree = p => p * 360;
// const gaugeDegreeToRadian = d => (d * Math.PI) / 180;
// const gaugePercentToRadian = p => gaugeDegreeToRadian(gaugePercentToDegree(p));
// const gaugeMapValue = (value, minRange, maxRange) => value * (maxRange - minRange) + minRange;

// class GaugeNeedle {
//   constructor(props) {
//     this.svg = props.svg;
//     this.len = props.len;
//     this.radius = props.radius * 3;
//   }

//   render(x, y) {
//     this.group = this.svg.append("g").attr("transform", `translate(${x},${y})`);
//     this.group.append("circle").attr("class", "gauge-chart__needle-base").attr("r", this.radius);
//     this.path = this.group.append("path").attr("class", "gauge-chart__needle").attr("d", this._getPath(0));
//   }

//   animateTo(p) {
//     const lastP = this.lastP || 0;
//     this.path.transition(`animateTo-${Math.random()}`)
//       .duration(2000)
//       .ease(d3.easeElastic)
//       .attrTween("d", () => {
//         const interpolate = d3.interpolate(lastP, p);
//         return t => this._getPath(interpolate(t));
//       });
//     this.lastP = p;
//   }

//   _getPath(p) {
//     const thetaRad = gaugePercentToRadian(p / 2),
//       topX = -this.len * Math.cos(thetaRad),
//       topY = -this.len * Math.sin(thetaRad),
//       leftX = this.radius * Math.cos(thetaRad - Math.PI / 2),
//       leftY = this.radius * Math.sin(thetaRad - Math.PI / 2),
//       rightX = this.radius * Math.cos(thetaRad + Math.PI / 2),
//       rightY = this.radius * Math.sin(thetaRad + Math.PI / 2);
//     return `M ${leftX} ${leftY} L ${topX} ${topY} L ${rightX} ${rightY}`;
//   }
// }

// class GaugeChart {
//   constructor(props) {
//     this.svg = props.svg;
//     this.outerRadius = props.outerRadius;
//     this.innerRadius = props.innerRadius;
//     this.gradientId = props.gradientId;
//     this.width = this.outerRadius * 2;
//     this.height = this.outerRadius * 1.7;
//   }

//   render() {
//     const arc = d3.arc()
//       .innerRadius(this.innerRadius)
//       .outerRadius(this.outerRadius)
//       .startAngle(-Math.PI * 0.85)
//       .endAngle(Math.PI * 0.85);

//     this.svg.attr("width", this.width)
//       .attr("height", this.height)
//       .append("path")
//       .attr("d", arc)
//       .attr("fill", `url(#${this.gradientId})`)
//       .attr("transform", `translate(${this.outerRadius},${this.outerRadius})`);

//     this.needle = new GaugeNeedle({
//       svg: this.svg,
//       len: this.outerRadius * 0.5,
//       radius: this.innerRadius * 0.1
//     });

//     this.needle.render(this.outerRadius, this.outerRadius);
//   }

//   animateTo(p) {
//     this.needle.animateTo(p);
//   }
// }

// function gaugeCreateGradient(svg, id) {
//   svg.attr("id", `${id}-gauge`);
//   const defs = svg.append("defs");
//   const gradient = defs.append("linearGradient")
//     .attr("id", id)
//     .attr("x1", "0%")
//     .attr("x2", "100%");

//   gradient.append("stop").attr("offset", "0%").attr("stop-color", "#d93d89");
//   gradient.append("stop").attr("offset", "50%").attr("stop-color", "#ffcc00");
//   gradient.append("stop").attr("offset", "100%").attr("stop-color", "#76e8b5");
// }
</script>

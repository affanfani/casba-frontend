<template>
  <div class="wrapper">
    <!-- <div id="versionID">Version {{ session.version }}</div> -->
    <div id="userID">{{ session.id }}</div>

    <div id="logo-wrapper">
      <a href="/">
        <img
          class="logo"
          src="@/assets/logos/casba_vistim/casba_vistim_1000w.png"
        />
      </a>
    </div>

    <div class="container">
      <div class="block">
        <h2 class="heading">Patient Reports</h2>

        <br />

        <div class="sort">
          <p class="float left">
            Sorted by: Most Recent Assessment ({{ total_assessments }} total)
          </p>
        </div>

        <div class="patient-list">
          <div v-for="p in patients" :key="p.patientId" class="expander">
            <div
              class="expander-short"
              @click="
                (e) => e.currentTarget.parentNode.classList.toggle('active')
              "
            >
              <div class="label">
                <p class="title">
                  {{ p.lname }}, {{ p.fname }}
                  <span v-if="p.minitial">{{ p.minitial }}.</span>
                </p>
                <p class="subtitle">Sex: {{ p.sex }}, Age: {{ p.age }}</p>
              </div>
              <i class="arrow down"></i>
            </div>
            <div class="expander-long">
              <div class="history-list">
                <div
                  v-for="a in p.assessments"
                  :key="a.assessmentId"
                  class="item"
                >
                  <p>Assessment Date: {{ a.date }}</p>
                  <p>
                    Status:
                    <span v-if="a.complete" class="complete">Completed</span
                    ><span v-else>Processing</span>
                  </p>
                  <div v-if="a.complete" class="commands">
                    <a :href="a.url">Download Report</a> |
                    <a href="https://forms.gle/8L55pww3vzDtbtWh9"
                      >Submit Feedback</a
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <br />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>

<script>
// import axios from 'axios';

export default {
  data() {
    return {
      total_assessments: 0,
      patients: [],
      session: { name: "", id: "", org: "", version: 0 },
    };
  },
  async created() {
    const db = require("../../test-db.json");
    this.session = db.session;
    this.patients = db.patients;
  },
};
</script>

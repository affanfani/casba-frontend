<script setup>
import { ref, nextTick, computed } from "vue";
import { useRouter } from "vue-router";
import BaseButton from "@/components/BaseButton.vue";
import BaseCard from "@/components/BaseCard.vue";
import BaseModal from "@/components/BaseModal.vue";
import FormField from "@/components/FormField.vue";
import InfoCard from "@/components/InfoCard.vue";

import { uploadData } from "aws-amplify/storage";
import { fetchUserAttributes } from "aws-amplify/auth";
import { v4 as uuidv4 } from "uuid";
import PageHeader from "@/components/PageHeader.vue";
import FileManager from "@/components/FileManager.vue";
import FileUploadProgress from "@/components/FileUploadProgress.vue";
import UserIDComponent from "@/components/UserIDComponent.vue";

// form validation utilities
import {
  validateFormData,
  prepareFormDataForSubmission,
} from "@/utils/form-validation.js";

defineOptions({ name: "UploadReport" });

const router = useRouter();
const emit = defineEmits(["upload-success"])

// Reactive data
const showSuccessModal = ref(false);
const showMoreInfo = ref(false);
const subject_id = ref("");
const subject_last_name = ref("");
const subject_first_name = ref("");
const subject_middle_initial = ref("");
const subject_dob = ref("");
const subject_sex = ref("");
const subject_handedness = ref("");
const assessment_date = ref("");
const assessment_technician = ref("");
const assessment_reason = ref("");
const filesToUpload = ref([]);
const uploadedFiles = ref([]);
const session = ref({ name: "", id: "", org: "", version: 0 });
const patients = ref([]);
const isUploading = ref(false);
const uploadKey = ref(0);
const successModal = ref(null);
const validationErrors = ref([]);

// New progress tracking for individual files
const fileUploadProgress = ref({});

// Computed property for isExpanded
const isExpanded = computed(() => showMoreInfo.value);

// Initialize session data
const initializeSession = async () => {
  try {
    const db = await import("../../test-db.json");
    session.value = db.session;
    patients.value = db.patients;
  } catch (error) {
    console.error("Error loading session data:", error);
  }
};

// Initialize on component mount
initializeSession();

// Methods
const navigateHome = () => {
  // emit("upload-success")
  closeSuccessModal();
  router.push({ name: "View-Reports" });
};

const closeSuccessModal = () => {
  // emit("upload-success")
  showSuccessModal.value = false;
  resetForm();
};

const closeInfo = () => {
  showMoreInfo.value = false;
};

const toggleMoreInfo = () => {
  showMoreInfo.value = !showMoreInfo.value;
};

const handleFilesChanged = (newFiles) => {
  filesToUpload.value = newFiles;
  // Reset progress tracking when files change
  fileUploadProgress.value = {};
  uploadedFiles.value = [];
};

// upload function with proper date formatting
// Replace your uploadAssessment function with this corrected version:

const uploadAssessment = async () => {
  await nextTick();

  // Create raw form data object
  const rawFormData = {
    subject_id: subject_id.value,
    subject_first_name: subject_first_name.value,
    subject_middle_initial: subject_middle_initial.value,
    subject_last_name: subject_last_name.value,
    subject_dob: subject_dob.value,
    subject_sex: subject_sex.value,
    subject_handedness: subject_handedness.value,
    assessment_date: assessment_date.value,
    assessment_technician: assessment_technician.value,
    assessment_reason: assessment_reason.value,
  };

  // Validate using raw form data - THIS IS THE ONLY PLACE VALIDATION RUNS
  const validation = validateFormData(rawFormData);
  validationErrors.value = validation.errors; // Set errors for display

  if (!validation.isValid) {
    // Scroll to top to show validation errors
    document.getElementById("uploadreportpage")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    return; // Exit early if validation fails
  }

  // Clear any previous errors since validation passed
  validationErrors.value = [];

  // Prepare formatted form data for submission
  const formattedData = prepareFormDataForSubmission(rawFormData);

  if (filesToUpload.value.length === 0) {
    alert("Please attach files before submitting.");
    return;
  }

  isUploading.value = true;

  // Initialize progress tracking for all files
  filesToUpload.value.forEach((file) => {
    fileUploadProgress.value[file.name] = {
      progress: 0,
      status: "uploading",
      error: null,
    };
  });

  try {
    // Upload files with individual progress tracking
    const uploadPromises = filesToUpload.value.map(async (file) => {
      try {
        console.log(`Starting upload for: ${file.name}`);
        const result = await uploadFile(file, formattedData);
        console.log(`Completed upload for: ${file.name}`);
        if (fileUploadProgress.value[file.name]) {
          fileUploadProgress.value[file.name].status = "completed";
          fileUploadProgress.value[file.name].progress = 100;
        }
        return result;
      } catch (error) {
        console.error(`Failed upload for: ${file.name}`, error);
        if (fileUploadProgress.value[file.name]) {
          fileUploadProgress.value[file.name].status = "error";
          fileUploadProgress.value[file.name].error = error.message;
        }
        throw error;
      }
    });

    console.log(`Uploading ${uploadPromises.length} file(s)`);
    await Promise.all(uploadPromises);
    console.log("All uploads completed successfully");
    await generateAndUploadManifest(formattedData);

    // Add debugging info
    console.log("=== UPLOAD COMPLETE DEBUG ===");
    console.log("Files uploaded:", uploadedFiles.value.length);
    console.log("Assessment Date (formatted):", formattedData.assessment_date);
    console.log("Subject ID:", formattedData.subject_id);

    // Show success modal
    showSuccessModal.value = true;
    await nextTick();
    successModal.value?.$el?.focus();
  } catch (error) {
    console.error("Error uploading files:", error);
    alert(
      "Error uploading files: " + (error.message || "Unknown error occurred")
    );
  } finally {
    isUploading.value = false;
    emit("upload-success")
  }
};

// UPDATED: Upload file function to use formatted data
const uploadFile = async (file, formattedData) => {
  try {
    // Simple validation - only check if file exists (no format restrictions)
    if (!file || !file.name) {
      throw new Error("Invalid file");
    }

    const result = await uploadData({
      path: ({ identityId }) =>
        `private/${identityId}/${formattedData.subject_id}/${formattedData.assessment_date}/${file.name}`,
      data: file,
      options: {
        contentType: file.type || "application/octet-stream",
        onProgress: ({ transferredBytes, totalBytes }) => {
          // Update individual file progress
          const progress = Math.round((transferredBytes / totalBytes) * 100);
          if (fileUploadProgress.value[file.name]) {
            fileUploadProgress.value[file.name].progress = progress;
          }
        },
      },
    }).result;

    uploadedFiles.value.push({
      name: file.name,
      path: result.path,
      size: file.size || 0,
      type: file.type || "application/octet-stream",
      uploadedAt: new Date().toISOString(),
    });

    return result.path;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw new Error(`Failed to upload ${file.name}: ${error.message}`);
  }
};

// UPDATED: Generate manifest using formatted data
const generateAndUploadManifest = async (formattedData) => {
  try {
    const userAttributes = await fetchUserAttributes();
    const sub = userAttributes.sub;

    if (!sub) {
      throw new Error("Unable to fetch user information");
    }

    // Use the formatted data for the manifest
    const manifest = {
      record_id: uuidv4(),
      subject_id: formattedData.subject_id,
      subject_first_name: formattedData.subject_first_name,
      subject_middle_initial: formattedData.subject_middle_initial,
      subject_last_name: formattedData.subject_last_name,
      subject_dob: formattedData.subject_dob, // Now properly formatted as YYYY-MM-DD
      subject_sex: formattedData.subject_sex,
      subject_handedness: formattedData.subject_handedness,
      assessment_date: formattedData.assessment_date, // Now properly formatted as YYYY-MM-DD
      assessment_technician: formattedData.assessment_technician,
      assessment_reason: formattedData.assessment_reason,
      owner: sub,
      files: uploadedFiles.value.map((file) => ({
        name: file.name,
        path: file.path,
      })),
    };

    // Validate that basic required fields are present
    const requiredFields = ["record_id", "subject_id", "owner"];
    for (const field of requiredFields) {
      if (!manifest[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Store in localStorage for later use
    localStorage.setItem("subject_id", formattedData.subject_id);
    localStorage.setItem("owner", sub);

    const manifestBlob = new Blob([JSON.stringify(manifest, null, 2)], {
      type: "application/json",
    });

    await uploadData({
      path: ({ identityId }) =>
        `private/${identityId}/${formattedData.subject_id}/${formattedData.assessment_date}/assessment_manifest.json`,
      data: manifestBlob,
      options: {
        contentType: "application/json",
      },
    }).result;

    console.log("Manifest uploaded successfully:", manifest.record_id);
  } catch (error) {
    console.error("Error uploading manifest:", error);
    throw new Error(`Failed to create assessment record: ${error.message}`);
  }
};
const resetForm = () => {
  subject_id.value = "";
  subject_last_name.value = "";
  subject_first_name.value = "";
  subject_middle_initial.value = "";
  subject_dob.value = "";
  subject_sex.value = "";
  subject_handedness.value = "";
  assessment_date.value = "";
  assessment_technician.value = "";
  assessment_reason.value = "";
  filesToUpload.value = [];
  uploadedFiles.value = [];
  uploadKey.value += 1;
  validationErrors.value = [];
  fileUploadProgress.value = {};
};

// Helper method to get field-specific error
const getFieldError = (fieldName) => {
  return validationErrors.value.find((error) =>
    error.toLowerCase().includes(fieldName.toLowerCase())
  );
};

// Check if a specific field has an error
const hasFieldError = (fieldName) => {
  return validationErrors.value.some((error) =>
    error.toLowerCase().includes(fieldName.toLowerCase())
  );
};

// NEW: Add the missing handleFileRetry method
const handleFileRetry = (fileName) => {
  console.log(`Retrying upload for: ${fileName}`);
  // Reset the file status
  if (fileUploadProgress.value[fileName]) {
    fileUploadProgress.value[fileName].status = "uploading";
    fileUploadProgress.value[fileName].progress = 0;
    fileUploadProgress.value[fileName].error = null;
  }
  // You can implement additional retry logic here if needed
};

// Add comprehensive debugging function at the end
const debugFailedUpload = async () => {
  try {
    console.log("=== COMPREHENSIVE UPLOAD DEBUG ===");

    const userAttributes = await fetchUserAttributes();
    const sub = userAttributes.sub;
    const lastRecordId = localStorage.getItem("last_record_id");
    const storedSubjectId = localStorage.getItem("subject_id");

    console.log("User Info:");
    console.log("- User ID:", sub);
    console.log("- Subject ID:", storedSubjectId);
    console.log("- Record ID:", lastRecordId);
    console.log("- Assessment Date:", assessment_date.value);

    // Check storage
    const { list, downloadData } = await import("aws-amplify/storage");
    const basePath = `private/${sub}/${storedSubjectId}/`;

    console.log("Checking storage path:", basePath);
    const result = await list({ path: basePath });
    console.log("Files in storage:", result.items.length);

    result.items.forEach((item) => {
      console.log(
        `- ${item.path} (${item.size} bytes, modified: ${item.lastModified})`
      );
    });

    // Check manifest
    const manifestItem = result.items.find((item) =>
      item.path.includes("assessment_manifest.json")
    );
    if (manifestItem) {
      console.log("Found manifest, reading content...");
      try {
        const manifestData = await downloadData({ path: manifestItem.path });
        const manifestText = await manifestData.body.text();
        const manifest = JSON.parse(manifestText);

        console.log("Manifest details:");
        console.log("- Files in manifest:", manifest.files?.length || 0);
        console.log(
          "- Total size:",
          manifest.metadata?.total_size || "unknown"
        );
        console.log("- Upload version:", manifest.metadata?.upload_version);

        manifest.files?.forEach((file) => {
          console.log(
            `  * ${file.name} (${file.size} bytes, type: ${file.type})`
          );
        });
      } catch (manifestError) {
        console.error("Error reading manifest:", manifestError);
      }
    } else {
      console.error("No manifest file found!");
    }
  } catch (error) {
    console.error("Debug function error:", error);
  }
};

// Make it available globally for console use
window.debugFailedUpload = debugFailedUpload;
</script>

<template>
  <div class="wrapper" id="uploadreportpage">
    <main class="container">
      <PageHeader
        title="New assessment upload"
        :action-link="{
          text: 'Return Home',
          to: { name: 'View-Reports' },
        }"
      />
      <!-- Success Modal -->
      <BaseModal
        :show="showSuccessModal"
        @close="closeSuccessModal"
        :close-on-backdrop="false"
        :show-close-button="true"
        ref="successModal"
      >
        <div class="success-content">
          <div class="success-icon">
            <svg
              width="32"
              height="32"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="32" cy="32" r="32" fill="#10B981" />
              <path
                d="M21 32L28 39L43 24"
                stroke="white"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
          <h3>Your upload succeeded!</h3>
          <p>Please allow up to 15 mins for processing your results.</p>
        </div>
        <template #footer>
          <div class="modal-actions">
            <BaseButton variant="primary" @click="navigateHome" size="small">
              Return Home
            </BaseButton>
          </div>
        </template>
      </BaseModal>

      <BaseCard variant="default" class="box-shadow">
        <form @submit.prevent="uploadAssessment" autocomplete="off">
          <!-- Subject Information Section -->
          <section class="form-section">
            <h2 class="section-title">Subject information</h2>

            <div class="form-grid">
              <div class="form-field-wrapper">
                <FormField
                  id="subject_id"
                  label="User ID"
                  v-model="subject_id"
                  required
                  placeholder="Enter subject ID"
                  :class="{ 'has-error': hasFieldError('subject id') }"
                />
                <div v-if="hasFieldError('subject id')" class="field-error">
                  {{ getFieldError("subject id") }}
                </div>
              </div>

              <div class="form-field-wrapper">
                <FormField
                  id="subject_dob"
                  label="Date of Birth"
                  type="date"
                  v-model="subject_dob"
                  placeholder="MM-DD-YYYY"
                  required
                />

                <div v-if="hasFieldError('birth')" class="field-error">
                  {{ getFieldError("birth") }}
                </div>
              </div>

              <div class="form-field-wrapper">
                <FormField
                  id="subject_sex"
                  label="Sex"
                  type="select"
                  v-model="subject_sex"
                  placeholder="Select"
                  :options="[
                    { value: 'Male', label: 'Male' },
                    { value: 'Female', label: 'Female' },
                    { value: 'Other', label: 'Other' },
                  ]"
                  required
                  :class="{ 'has-error': hasFieldError('sex') }"
                />
                <div v-if="hasFieldError('sex')" class="field-error">
                  {{ getFieldError("sex") }}
                </div>
              </div>
            </div>

            <div class="form-grid">
              <FormField
                id="subject_first_name"
                label="First name"
                v-model="subject_first_name"
                placeholder="Olivia"
              />
              <FormField
                id="subject_middle_initial"
                label="Middle Initial"
                v-model="subject_middle_initial"
                placeholder=""
              />
              <FormField
                id="subject_last_name"
                label="Last name"
                v-model="subject_last_name"
                placeholder="Rhye"
              />
            </div>

            <!-- Hidden handedness field -->
            <div style="display: none">
              <FormField
                id="subject_handedness"
                label="Handedness"
                type="select"
                v-model="subject_handedness"
                :options="[
                  { value: 'Left', label: 'Left' },
                  { value: 'Right', label: 'Right' },
                  { value: 'Both', label: 'Both' },
                ]"
              />
            </div>
          </section>

          <!-- Assessment Information Section -->
          <section class="form-section">
            <h2 class="section-title">Assessment information</h2>

            <div class="form-grid">
              <div class="form-field-wrapper">
                <FormField
                  id="assessment_date"
                  label="Assessment Date"
                  type="date"
                  v-model="assessment_date"
                  placeholder="MM-DD-YYYY"
                  required
                />
                <div
                  v-if="hasFieldError('assessment date')"
                  class="field-error"
                >
                  {{ getFieldError("assessment date") }}
                </div>
              </div>

              <div class="form-field-wrapper">
                <FormField
                  id="assessment_technician"
                  label="Assessment Technician"
                  v-model="assessment_technician"
                  placeholder="Mary"
                  required
                  :class="{ 'has-error': hasFieldError('technician') }"
                />
                <div v-if="hasFieldError('technician')" class="field-error">
                  {{ getFieldError("technician") }}
                </div>
              </div>

              <FormField
                id="assessment_reason"
                label="Reason"
                v-model="assessment_reason"
                placeholder="Cognitive Complaint"
              />
            </div>
          </section>

          <!-- Assessment Uploads Section -->
          <section class="form-section">
            <h2 class="section-title">Assessment uploads</h2>
            <div class="moreinfo-btn">
              <BaseButton
                variant="tertiary"
                type="button"
                size="medium"
                :aria-expanded="isExpanded"
                @click="toggleMoreInfo"
              >
                More information
                <svg
                  class="chevron"
                  :class="{ rotated: isExpanded }"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    d="M6 9l6 6 6-6"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </BaseButton>
            </div>

            <InfoCard v-if="showMoreInfo" @close="closeInfo">
              <p>
                For a standard session, three files should be uploaded in the
                ".eeg", ".vmrk", and ".vhdr" formats. These contain necessary
                EEG and marker data to perform analysis. If the session produced
                multiple sets of files for a valid session, multiple sets of
                these three files may be uploaded and will be included in
                analysis. In the case of invalid data (e.g., a session was
                started and terminated prior to collection, but produced files),
                please use the timestamps in the file names and the size of the
                files (longer sessions are larger) to determine which contain
                the data from the primary session.
              </p>
            </InfoCard>
            <div class="upload-section">
              <FileManager
                v-if="!isUploading"
                :files-to-upload="filesToUpload"
                :is-uploading="isUploading"
                :file-upload-progress="fileUploadProgress"
                @files-changed="handleFilesChanged"
                @file-retry="handleFileRetry"
              />

              <FileUploadProgress
                v-if="isUploading"
                :files="filesToUpload"
                :file-upload-progress="fileUploadProgress"
                :is-uploading="isUploading"
                @file-retry="handleFileRetry"
              />
            </div>
          </section>

          <div class="form-actions">
            <BaseButton
              type="submit"
              variant="primary"
              size="small"
              :disabled="isUploading || filesToUpload.length === 0"
            >
              {{ isUploading ? "Uploading..." : "Submit" }}
            </BaseButton>
          </div>
        </form>
      </BaseCard>
    </main>
    <UserIDComponent />
  </div>
</template>

<style lang="scss" scoped>
#uploadreportpage {
  overflow-y: auto;
  min-height: 100vh;
  background-color: #ffffff;
}

.container {
  max-width: 50rem;
}

// Validation errors summary
.validation-errors {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1.5rem;

  h3 {
    color: #dc2626;
    font-size: 1rem;
    font-weight: 600;
    margin: 0 0 0.5rem 0;
  }

  ul {
    margin: 0;
    padding-left: 1.5rem;

    li {
      color: #dc2626;
      font-size: 0.875rem;
      margin-bottom: 0.25rem;
    }
  }
}

// Form field error styling
.form-field-wrapper {
  position: relative;
}

.field-error {
  color: #dc2626;
  font-size: 0.75rem;
  margin-top: 0.25rem;
  font-weight: 500;
}

.has-error :deep(.form-field__input),
.has-error :deep(.form-field__dropdown-trigger),
.has-error :deep(.date-input) {
  border-color: #dc2626;
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
}

.modal-actions {
  display: flex;
  gap: 0.5rem;
  justify-content: stretch;
  align-items: space-between;
  padding: 1rem;

  @media (max-width: 640px) {
    flex-direction: column;

    button {
      width: 100%;
    }
  }
}

// Success modal styling
.success-content {
  text-align: center;

  .success-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0.25rem;
    color: white;
    border-radius: 50%;
    position: relative;
    z-index: 1;
    margin: 1rem auto;
  }

  .success-icon::before {
    content: "";
    position: absolute;
    width: 3rem;
    height: 3rem;
    background: rgba(0, 255, 0, 0.2);
    border-radius: 50%;
    z-index: -1;
  }

  .success-icon::after {
    content: "";
    position: absolute;
    width: 4.5rem;
    height: 4.5rem;
    background: rgba(0, 255, 0, 0.1);
    border-radius: 50%;
    z-index: -2;
  }

  h3 {
    color: #111827;
    font-size: 1.5rem;
    font-weight: 600;
    margin: 0 0 0.75rem 0;
    line-height: 1.33;
  }

  p {
    color: #6b7280;
    font-size: 1rem;
    margin: 0;
    line-height: 1.5;
  }
}

// File summary styling (for pre-upload state)
.file-summary {
  margin-top: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 0.5rem;
  border: 1px solid #e2e8f0;

  h4 {
    margin: 0 0 0.5rem 0;
    font-size: 0.875rem;
    font-weight: 600;
    color: #374151;
  }

  .file-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .file-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 0;
    border-bottom: 1px solid #e2e8f0;

    &:last-child {
      border-bottom: none;
    }

    .file-name {
      font-size: 0.875rem;
      color: #374151;
      font-weight: 500;
    }

    .file-size {
      font-size: 0.75rem;
      color: #6b7280;
    }
  }
}

.upload-header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
}

.upload-header > button {
  width: fit-content;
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

.form-section {
  &:not(:last-child) {
    border-bottom: 1px solid #e4e7ec;
  }
}

.section-title {
  font-size: 1.25rem;
  font-weight: 500;
  color: #101828;
  margin: 1rem auto 1.5rem auto;
  text-align: center;
  line-height: 1.875rem;
  letter-spacing: 0%;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 0.25rem;

  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}

.moreinfo-btn {
  display: flex;
  justify-content: center;
  margin-top: -1.5rem;
}

.moreinfo-btn .chevron {
  margin-left: 0.25rem;
  transition: transform 0.2s ease;
}

.moreinfo-btn .chevron.rotated {
  transform: rotate(180deg);
}

.moreinfo-btn .chevron path {
  stroke: #dd2590;
}

.upload-section {
  padding: 1rem 0 1.5rem 0;
  border-bottom: 1px solid #e4e7ec;

  h3 {
    font-size: 1rem;
    font-weight: 500;
    color: #374151;
    margin-bottom: 0.5rem;
  }
}

.form-actions {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 2rem;
  gap: 1rem;
}

.back-arrow {
  margin-left: 0.25rem;
}

@media (max-width: 768px) {
  .container {
    margin: 1rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .heading {
    margin: 1rem 0;
  }
}
</style>

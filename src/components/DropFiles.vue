<script setup>
import { ref, watch } from "vue";
import BaseButton from "@/components/BaseButton.vue";
import UploadIcon from "@/assets/images/upload-icon.png";

// Define emits
const emit = defineEmits(["files-changed"]);

const props = defineProps({
  showPreviews: { type: Boolean, default: true },
});

// Reactive data
const isDragging = ref(false);
const files = ref([]);
const file = ref(null);

// Watch for files changes
watch(
  files,
  (newFiles) => {
    emit("files-changed", newFiles);
  },
  { deep: true }
);

// Methods
const onChange = () => {
  // grab current selection
  const selected = [...file.value.files];
  if (!selected.length) return;

  files.value = selected; // update previews
  emit("files-changed", selected); // update parent immediately

  file.value.value = ""; // ← reset the input so the
  //    same files can be chosen again
};

// Function to check if the file is EEG type
const isEEGFile = (fileObj) => {
  const eegFileExtensions = [
    ".eeg",
    ".cnt",
    ".vhdr",
    ".vmrk",
    ".dat",
    ".fif",
    ".evt",
  ];
  return eegFileExtensions.some((ext) => fileObj.name.endsWith(ext));
};

const generateThumbnail = (fileObj) => {
  // Only generate thumbnail for non-EEG filetypes
  if (isEEGFile(fileObj)) return null;

  let fileSrc = URL.createObjectURL(fileObj);
  setTimeout(() => {
    URL.revokeObjectURL(fileSrc);
  }, 1000);
  return fileSrc;
};

const makeName = (name) => {
  return (
    name.split(".")[0].substring(0, 3) +
    "..." +
    name.split(".")[name.split(".").length - 1]
  );
};

const remove = (i) => {
  files.value.splice(i, 1);
  emit("files-changed", [...files.value]);
};

const dragover = (e) => {
  e.preventDefault();
  isDragging.value = true;
};

const dragleave = () => {
  isDragging.value = false;
};

const drop = (e) => {
  e.preventDefault();
  file.value.files = e.dataTransfer.files;
  onChange();
  isDragging.value = false;
};
</script>

<template>
  <div class="main">
    <div
      class="dropzone-container"
      @dragover="dragover"
      @dragleave="dragleave"
      @drop="drop"
    >
      <input
        type="file"
        multiple
        name="file"
        id="fileInput"
        class="hidden-input"
        @change="onChange"
        ref="file"
        accept=".pdf,.jpg,.jpeg,.png, .eeg, .cnt, .vhdr, .vmrk, .dat, .fif, .evt"
      />

      <label for="fileInput" class="file-label">
        <div v-if="isDragging">Release to drop files here.</div>
        <div v-else className="upload-container">
          <img :src="UploadIcon" alt="Upload" />

          <p>
            <span class="click-link">Click to upload</span> or drag and drop
          </p>
          <p class="supporting-text">EEG, VMRK, and VHDR</p>
        </div>
      </label>
      <div
        v-if="props.showPreviews && files.length"
        class="preview-container mt-4"
      >
        <div v-for="file in files" :key="file.name" class="preview-card">
          <div>
            <!-- Display thumbnail only if it's not an EEG filetype -->
            <img
              v-if="!isEEGFile(file)"
              class="preview-img"
              :src="generateThumbnail(file)"
            />
            <p :title="file.name">
              {{ makeName(file.name) }}
            </p>
          </div>

          <BaseButton
            variant="tertiary"
            size="small"
            @click="remove(files.indexOf(file))"
            class="remove-button"
            :aria-label="`Remove ${file.name}`"
          >
            ×
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.main {
  /* flex-grow: 1; */
  align-items: center;
  justify-content: center;
  text-align: center;
}
.dropzone-container {
  border: 1px solid #d0d5dd;
  border-radius: 0.5rem;
}
.dropzone-container:hover {
  border: 1px solid #d0d5dd;
}
.hidden-input {
  opacity: 0;
  overflow: hidden;
  position: absolute;
  width: 1px;
  height: 1px;
}
.file-label {
  font-size: 1rem;
  display: block;
  cursor: pointer;
  font-family: Inter;
  font-weight: 500;
  font-size: 0.875rem;
  line-height: 1.25rem;
  letter-spacing: 0%;
  color: #667085;
}
.file-label div {
  padding: 1rem;
}

.upload-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.upload-container > img {
  width: 2.5rem;
  height: auto;
  margin: 1rem auto;
}

.click-link {
  color: #dd2590;
  font-weight: 500;
  font-family: inherit;
}

.supporting-text {
  color: #667085;
  font-family: Inter;
  font-weight: 400;
  font-size: 0.75rem;
  line-height: 1.125rem;
  letter-spacing: 0%;
  text-align: center;
}
.preview-container {
  display: flex;
  margin-top: 2rem;
  margin: auto;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  overflow: hidden;
  margin-bottom: 40px;
  width: 100%;
}
.preview-card {
  display: flex;
  border: 1px solid #a2a2a2;
  padding: 5px;
  margin-left: 5px;
  align-items: center;
  justify-content: space-between;
  width: auto;
}
.preview-img {
  width: 50px;
  height: 50px;
  border-radius: 5px;
  border: 1px solid #a2a2a2;
  background-color: #a2a2a2;
}

.remove-button {
  min-width: auto !important;
  padding: 0.25rem 0.5rem !important;
  font-size: 1.2rem !important;
  line-height: 1 !important;
  margin-left: 0.5rem;
}
</style>

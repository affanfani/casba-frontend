// form-validation.js
// Enhanced form validation and data formatting utilities for AWS GraphQL
// NOTE: Always treat `YYYY-MM-DD` as a *local* date (no timezone) to avoid off-by-one issues.

/**
 * Parse a date value into a JS Date while treating `YYYY-MM-DD` as *local* midnight.
 * Returns `null` if invalid.
 */
export const parseAwsLocalDate = (value) => {
  if (!value) return null;

  // Date-only (YYYY-MM-DD) => construct with local components to avoid UTC shift
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return isNaN(dt.getTime()) ? null : dt;
  }

  // Fallback to native parsing for other formats / Date objects
  const dt = new Date(value);
  return isNaN(dt.getTime()) ? null : dt;
};

/**
 * Convert date values to backend-compatible format while keeping UI flexible
 * FIXED: Prevents timezone offset issues that cause date shifting
 * @param {string|Date|null|undefined} dateValue - The date value to convert
 * @returns {string|null} - Backend date format (YYYY-MM-DD) or null
 */
export const toAWSDate = (dateValue) => {
  // Return null for empty/invalid values
  if (
    !dateValue ||
    dateValue === "" ||
    dateValue === null ||
    dateValue === undefined
  ) {
    return null;
  }

  try {
    // If it's already a properly formatted backend date string, return it
    if (
      typeof dateValue === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
    ) {
      return dateValue;
    }

    let year, month, day;

    if (typeof dateValue === "string") {
      // Handle MM/DD/YYYY
      if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateValue)) {
        const [monthStr, dayStr, yearStr] = dateValue.split("/");
        year = parseInt(yearStr, 10);
        month = parseInt(monthStr, 10);
        day = parseInt(dayStr, 10);
      }
      // Handle DD.MM.YYYY
      else if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(dateValue)) {
        const [dayStr, monthStr, yearStr] = dateValue.split(".");
        year = parseInt(yearStr, 10);
        month = parseInt(monthStr, 10);
        day = parseInt(dayStr, 10);
      }
      // Handle ISO YYYY-MM-DD (redundant guard — already returned above, but safe)
      else if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
        const [yearStr, monthStr, dayStr] = dateValue.split("-");
        year = parseInt(yearStr, 10);
        month = parseInt(monthStr, 10);
        day = parseInt(dayStr, 10);
      }
      // Fallback: parse and extract *local* components
      else {
        const date = new Date(dateValue);
        if (isNaN(date.getTime())) {
          console.warn("Invalid date value:", dateValue);
          return null;
        }
        year = date.getFullYear();
        month = date.getMonth() + 1;
        day = date.getDate();
      }
    } else {
      // Handle Date objects - extract local components
      const date = new Date(dateValue);
      if (isNaN(date.getTime())) {
        console.warn("Invalid date value:", dateValue);
        return null;
      }
      year = date.getFullYear();
      month = date.getMonth() + 1;
      day = date.getDate();
    }

    // Validate the extracted components
    if (
      !year ||
      !month ||
      !day ||
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31 ||
      year < 1900 ||
      year > 2100
    ) {
      console.warn("Invalid date components:", {
        year,
        month,
        day,
        original: dateValue,
      });
      return null;
    }

    // Format as YYYY-MM-DD with proper zero padding
    const formattedMonth = String(month).padStart(2, "0");
    const formattedDay = String(day).padStart(2, "0");

    const result = `${year}-${formattedMonth}-${formattedDay}`;
    // Optional debug:
    // console.log(`Date conversion: "${dateValue}" -> "${result}"`);
    return result;
  } catch (error) {
    console.warn("Error processing date:", dateValue, error);
    return null;
  }
};

/**
 * Validate date format and constraints
 * @param {string} dateValue - Date value to validate
 * @param {string} type - Date type ('birth' or 'assessment')
 * @returns {object} - Validation result with isValid and error message
 */
export const validateDate = (dateValue, type = "default") => {
  if (!dateValue || dateValue === "") {
    return { isValid: false, error: "Date is required" };
  }

  // Normalize first
  const awsFormattedDate = toAWSDate(dateValue);
  if (!awsFormattedDate) {
    return { isValid: false, error: "Invalid date format" };
  }

  // Parse as local date (no TZ shift)
  const date = parseAwsLocalDate(awsFormattedDate);
  if (!date) {
    return { isValid: false, error: "Invalid date format" };
  }

  const today = new Date();
  // Set today to end of day for fair comparison
  today.setHours(23, 59, 59, 999);

  if (type === "birth") {
    if (date > today) {
      return { isValid: false, error: "Birth date cannot be in the future" };
    }
    const minDate = new Date();
    minDate.setFullYear(minDate.getFullYear() - 150);
    if (date < minDate) {
      return { isValid: false, error: "Birth date is too far in the past" };
    }
  }

  if (type === "assessment") {
    const maxDate = new Date();
    maxDate.setFullYear(maxDate.getFullYear() + 1);
    if (date > maxDate) {
      return {
        isValid: false,
        error: "Assessment date cannot be more than 1 year in the future",
      };
    }
    const minDate = new Date();
    minDate.setFullYear(minDate.getFullYear() - 10);
    if (date < minDate) {
      return {
        isValid: false,
        error: "Assessment date is too far in the past",
      };
    }
  }

  return { isValid: true, error: null };
};

/**
 * Validate form data before submission
 * @param {object} formData - Form data object
 * @returns {object} - Validation result
 */
export const validateFormData = (formData) => {
  const errors = [];

  // Required field validation
  if (!formData.subject_id?.trim()) errors.push("Subject ID is required");
  if (!formData.subject_sex?.trim()) errors.push("Sex is required");
  if (!formData.assessment_technician?.trim())
    errors.push("Assessment Technician is required");

  // Date validation
  const dobValidation = validateDate(formData.subject_dob, "birth");
  if (!dobValidation.isValid)
    errors.push(`Date of Birth: ${dobValidation.error}`);

  const assessmentDateValidation = validateDate(
    formData.assessment_date,
    "assessment"
  );
  if (!assessmentDateValidation.isValid)
    errors.push(`Assessment Date: ${assessmentDateValidation.error}`);

  // Cross-field validation
  if (dobValidation.isValid && assessmentDateValidation.isValid) {
    try {
      const dobAws = toAWSDate(formData.subject_dob);
      const assessmentAws = toAWSDate(formData.assessment_date);
      if (dobAws && assessmentAws && assessmentAws < dobAws) {
        errors.push("Assessment date cannot be before birth date");
      }
    } catch (error) {
      console.warn("Could not perform cross-date validation:", error);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Prepare form data for submission - with proper date formatting
 * @param {object} rawFormData - Raw form data
 * @returns {object} - Sanitized form data ready for submission
 */
export const prepareFormDataForSubmission = (rawFormData) => {
  const result = {
    subject_id: rawFormData.subject_id?.trim() || null,
    subject_first_name: rawFormData.subject_first_name?.trim() || null,
    subject_middle_initial: rawFormData.subject_middle_initial?.trim() || null,
    subject_last_name: rawFormData.subject_last_name?.trim() || null,
    subject_dob: toAWSDate(rawFormData.subject_dob),
    subject_sex: rawFormData.subject_sex?.trim() || null,
    subject_handedness: rawFormData.subject_handedness?.trim() || null,
    assessment_date: toAWSDate(rawFormData.assessment_date),
    assessment_technician: rawFormData.assessment_technician?.trim() || null,
    assessment_reason: rawFormData.assessment_reason?.trim() || null,
  };

  // Optional debug:
  // console.log("Form data preparation:", {
  //   rawDOB: rawFormData.subject_dob, awsDOB: result.subject_dob,
  //   rawAssessment: rawFormData.assessment_date, awsAssessment: result.assessment_date
  // });

  return result;
};

/**
 * Enhanced defensive GraphQL query wrapper with better error handling
 * @param {object} client - AWS Amplify GraphQL client
 * @param {string} query - GraphQL query string
 * @param {object} variables - GraphQL query variables (optional)
 * @returns {Array} - Array of assessment items
 */
export const fetchAssessmentsDefensively = async (
  client,
  query,
  variables = {}
) => {
  try {
    // console.log("Making GraphQL request with variables:", variables);
    const response = await client.graphql({ query, variables });

    // Check if there are GraphQL errors in the response
    if (response.errors && response.errors.length > 0) {
      console.warn("⚠️ GraphQL returned errors:", response.errors);

      // Log each error in detail
      response.errors.forEach((error, index) => {
        console.warn(`📍 GraphQL Error ${index + 1}:`, {
          message: error.message,
          path: error.path,
          extensions: error.extensions,
        });

        // Check for date serialization errors specifically
        if (
          error.message?.includes("Unable to serialize") ||
          error.message?.includes("date") ||
          error.message?.includes("DateTime")
        ) {
          console.warn("🔍 Date serialization error detected:", error.message);
        }
      });

      // Still return data if available, even with errors
      const items = response.data?.listCasbaSubjectAssessments?.items ?? [];
      // Filter out items that might have problematic dates
      const validItems = items.filter((item) => {
        if (!item) return false;
        // Skip items with empty string dates (these cause serialization errors)
        if (item.subject_dob === "" || item.assessment_date === "") {
          console.warn(
            `Filtering out item with empty date strings: ${item.id}`
          );
          return false;
        }
        return true;
      });

      return validItems;
    }

    // Success case - no errors
    const items = response.data?.listCasbaSubjectAssessments?.items ?? [];
    return items;
  } catch (error) {
    console.error("💥 Network/Client error fetching assessments:", {
      message: error.message,
      name: error.name,
      data: error.data,
      errors: error.errors,
    });

    // Handle the case where AWS throws successful responses as errors
    if (error.data && error.data.listCasbaSubjectAssessments) {
      console.log("🔄 AWS threw success as error, extracting data...");
      const items = error.data.listCasbaSubjectAssessments.items ?? [];

      // Filter out problematic items
      const validItems = items.filter((item) => {
        if (!item) return false;
        return item.subject_dob !== "" && item.assessment_date !== "";
      });

      return validItems;
    }

    // Check if it's a date serialization error
    if (
      error.message?.includes("Unable to serialize") ||
      error.message?.includes("as a valid date") ||
      error.message?.includes("DateTime")
    ) {
      console.warn(
        "🚨 Detected date serialization error. Some records have invalid dates."
      );
      // Return empty array to prevent app crash
      return [];
    }

    // For other types of errors, re-throw
    throw new Error(`Failed to fetch assessments: ${error.message}`);
  }
};

/**
 * Utility function to safely format dates for display
 * Treats `YYYY-MM-DD` as local date.
 * @param {string} dateValue - Date value to format
 * @param {object} options - { locale, formatOptions, fallback }
 * @returns {string} - Formatted date string
 */
export const formatDateForDisplay = (dateValue, options = {}) => {
  if (!dateValue || dateValue === "" || dateValue === null) {
    return options.fallback || "Not provided";
  }

  try {
    const date = parseAwsLocalDate(dateValue);
    if (!date) return options.fallback || "Invalid date";

    const locale = options.locale || "en-US";
    const formatOptions = options.formatOptions || {
      year: "numeric",
      month: "short",
      day: "numeric",
    };

    return date.toLocaleDateString(locale, formatOptions);
  } catch (error) {
    console.warn("Error formatting date:", dateValue, error);
    return options.fallback || "Invalid date";
  }
};

/**
 * Utility function to calculate age safely
 * @param {string} dobString - Date of birth string
 * @returns {string|number} - Age in years or "Unknown"
 */
export const calculateAge = (dobString) => {
  if (!dobString || dobString === "") {
    return "Unknown";
  }

  try {
    const birthDate = parseAwsLocalDate(dobString);
    if (!birthDate) return "Unknown";

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age >= 0 ? age : "Unknown";
  } catch (error) {
    console.warn("Error calculating age for DOB:", dobString, error);
    return "Unknown";
  }
};

// Export configuration object for date handling
export const dateHandlingConfig = {
  // Regex patterns for common date formats
  datePatterns: {
    iso: /^\d{4}-\d{2}-\d{2}$/,
    us: /^\d{1,2}\/\d{1,2}\/\d{4}$/,
    eu: /^\d{1,2}\.\d{1,2}\.\d{4}$/,
  },

  // Default date constraints
  constraints: {
    birth: { maxAge: 150, futureAllowed: false },
    assessment: { maxFutureYears: 1, maxPastYears: 10 },
  },

  // Error messages
  messages: {
    required: "This field is required",
    invalidFormat: "Invalid date format",
    futureNotAllowed: "Date cannot be in the future",
    tooFarFuture: "Date is too far in the future",
    tooFarPast: "Date is too far in the past",
    beforeBirth: "Assessment date cannot be before birth date",
  },

  // Display formatting options
  displayFormats: {
    short: { year: "numeric", month: "short", day: "numeric" },
    long: { year: "numeric", month: "long", day: "numeric" },
    compact: { year: "2-digit", month: "2-digit", day: "2-digit" },
  },
};

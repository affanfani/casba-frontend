/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const createCasbaSubjectAssessment = /* GraphQL */ `
  mutation CreateCasbaSubjectAssessment(
    $input: CreateCasbaSubjectAssessmentInput!
    $condition: ModelCasbaSubjectAssessmentConditionInput
  ) {
    createCasbaSubjectAssessment(input: $input, condition: $condition) {
      id
      subject_id
      assessment_date
      subject_last_name
      subject_first_name
      subject_middle_initial
      subject_dob
      subject_sex
      subject_handedness
      assessment_technician
      assessment_reason
      owner
      amyloid_prediction
      ptau_prediction
      fcsrt_prediction
      cerad_prediction
      abeta_ratio_prediction
      mmse_prediction
      physician_notes
      indications_for_study
      eeg_methods
      eeg_description
      eeg_impression
      board_certified
      eeg_snapshot_url
      signal_quality
      status
      result_message
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const updateCasbaSubjectAssessment = /* GraphQL */ `
  mutation UpdateCasbaSubjectAssessment(
    $input: UpdateCasbaSubjectAssessmentInput!
    $condition: ModelCasbaSubjectAssessmentConditionInput
  ) {
    updateCasbaSubjectAssessment(input: $input, condition: $condition) {
      id
      subject_id
      assessment_date
      subject_last_name
      subject_first_name
      subject_middle_initial
      subject_dob
      subject_sex
      subject_handedness
      assessment_technician
      assessment_reason
      owner
      amyloid_prediction
      ptau_prediction
      fcsrt_prediction
      cerad_prediction
      abeta_ratio_prediction
      mmse_prediction
      physician_notes
      indications_for_study
      eeg_methods
      eeg_description
      eeg_impression
      board_certified
      eeg_snapshot_url
      signal_quality
      status
      result_message
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const deleteCasbaSubjectAssessment = /* GraphQL */ `
  mutation DeleteCasbaSubjectAssessment(
    $input: DeleteCasbaSubjectAssessmentInput!
    $condition: ModelCasbaSubjectAssessmentConditionInput
  ) {
    deleteCasbaSubjectAssessment(input: $input, condition: $condition) {
      id
      subject_id
      assessment_date
      subject_last_name
      subject_first_name
      subject_middle_initial
      subject_dob
      subject_sex
      subject_handedness
      assessment_technician
      assessment_reason
      owner
      amyloid_prediction
      ptau_prediction
      fcsrt_prediction
      cerad_prediction
      abeta_ratio_prediction
      mmse_prediction
      physician_notes
      indications_for_study
      eeg_methods
      eeg_description
      eeg_impression
      board_certified
      eeg_snapshot_url
      signal_quality
      status
      result_message
      createdAt
      updatedAt
      __typename
    }
  }
`;

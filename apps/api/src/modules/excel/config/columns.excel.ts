export const applicationsColumns = [
  { header: 'Id', key: 'id', width: 5 },
  { header: 'First Name', key: 'first-name', width: 15 },
  { header: 'Last Name', key: 'last-name', width: 15 },
  { header: 'Email', key: 'email', width: 25 },
  { header: 'Date of Birth', key: 'dob', width: 15 },
  { header: 'CNIE', key: 'cnie', width: 12 },
  { header: 'City', key: 'city', width: 15 },
  { header: 'Updated City', key: 'updated-city', width: 15 },
  { header: 'Region', key: 'region', width: 20 },
  { header: 'Phone number', key: 'phone-number', width: 17 },
  { header: 'Allergies or Medication', key: 'alergies-or-medication', width: 20 },
  { header: 'guardianFullName', key: 'guardian-fullname', width: 15 },
  { header: 'guardianPhoneNumber', key: 'huardian-phone-number', width: 15 },
  { header: 'relationshipWithGuardian', key: 'relationship-with-guardian', width: 15 },

  { header: 'Education Level', key: 'education-level', width: 20 },
  { header: 'Education Field', key: 'education-field', width: 15 },
  { header: 'Highschool', key: 'highschool', width: 15 },
  { header: 'Highschool City', key: 'highschool-city', width: 20 },
  { header: 'Highschool Region', key: 'highschool-region', width: 20 },
  { header: 'is Highschool far from home', key: 'is-highschool-far-from-home', width: 20 },

  {
    header: 'Have you participated in competitions before ?',
    key: 'has-previous-experiences',
    width: 15,
  },
  {
    header: '[details] Previous experiences',
    key: 'previous-experiences',
    width: 20,
  },
  {
    header: 'Have you participated in MTYM before ?',
    key: 'has-previous-mtym-participations',
    width: 15,
  },
  {
    header: '[details] Previous MTYM participation',
    key: 'previous-mtym-participations',
    width: 20,
  },
  { header: 'Motivations', key: 'id', width: 30 },
  { header: 'Comments', key: 'id', width: 30 },

  { header: 'CNIE', key: 'cnie', width: 10 },
  { header: 'Photo', key: 'photo', width: 10 },
  { header: 'Grades', key: 'grades', width: 10 },

  { header: 'Status', key: 'status', width: 15 },
  { header: 'Reviewer', key: 'reviewer', width: 30 },

  { header: 'Team ID', key: 'team_id', width: 10 },
  { header: 'Team Name', key: 'team_name', width: 10 },
  { header: 'Team Quadrigram', key: 'team_quadrigram', width: 10 },
  { header: 'Team Status', key: 'team_status', width: 15 },
  { header: 'Team Interim Reports N°', key: 'team_intermediate_reports_number', width: 15 },
  { header: 'Team Interim Decision', key: 'team_intermediate_decision', width: 15 },
  { header: 'Team Qualif Center', key: 'team_qualif_center', width: 15 },
  { header: 'Team Final Reports N°', key: 'team_final_reports_number', width: 15 },
  { header: 'Final Report Problem 1', key: 'final_report_problem_1', width: 20 },
  { header: 'Final Report Problem 2', key: 'final_report_problem_2', width: 20 },
  { header: 'Final Report Problem 3', key: 'final_report_problem_3', width: 20 },
  { header: 'Final Report Problem 4', key: 'final_report_problem_4', width: 20 },
  { header: 'Defense Preference 1', key: 'defense_preference_1', width: 20 },
  { header: 'Defense Preference 2', key: 'defense_preference_2', width: 20 },
  { header: 'Defense Preference 3', key: 'defense_preference_3', width: 20 },
  { header: 'Defense Preference 4', key: 'defense_preference_4', width: 20 },
  { header: 'Parental Authorization', key: 'parental-authorization', width: 25 },
  { header: 'Parental Authorization Check', key: 'parental-authorization-check', width: 15 },
  { header: 'Code de Conduite', key: 'code-of-conduct', width: 25 },
];

export const participantDetailsColumns = [
  // Medical information (1-14)
  { header: 'Gender', key: 'gender', width: 10 },
  { header: 'Guardian Full Name', key: 'guardian-full-name', width: 20 },
  { header: 'Guardian Phone Number', key: 'guardian-phone-number', width: 18 },
  { header: 'Second Contact Full Name', key: 'second-contact-full-name', width: 20 },
  { header: 'Second Contact Phone Number', key: 'second-contact-phone-number', width: 18 },
  { header: 'Food Allergy', key: 'food-allergy', width: 20 },
  { header: 'Non-Food Allergy', key: 'non-food-allergy', width: 20 },
  { header: 'Is On Medication', key: 'is-on-medication', width: 10 },
  { header: 'Medication', key: 'medication', width: 25 },
  { header: 'Has Illness or Disability', key: 'has-illness-or-disability', width: 10 },
  { header: 'Illness or Disability Details', key: 'illness-or-disability-details', width: 25 },
  { header: 'Has Been Hospitalized', key: 'has-been-hospitalized', width: 10 },
  { header: 'Special Needs', key: 'special-accommodations', width: 10 },
  { header: 'Special Needs Details', key: 'special-accommodations-details', width: 25 },

  // Logistics (15-18)
  { header: 'Departure Shuttle', key: 'need-departure-shuttle', width: 15 },
  { header: 'Estimated Arrival Time', key: 'estimated-arrival-time', width: 10 },
  { header: 'Return Shuttle', key: 'need-arrival-shuttle', width: 10 },
  { header: 'Roommate Preference', key: 'roommate-preference', width: 20 },

  // Activities (19-21)
  { header: 'Have Talent', key: 'have-talent', width: 10 },
  { header: 'Talent Description', key: 'talent-description', width: 25 },
  { header: 'Workshops', key: 'workshops', width: 45 },

  // Files (22-25)
  { header: 'Photo', key: 'photo', width: 10 },
  { header: 'Identity Document', key: 'identity-document', width: 10 },
  { header: 'Code of Conduct', key: 'code-of-conduct', width: 10 },
  { header: 'Parental Authorization', key: 'parental-authorization', width: 10 },

  // Status (26)
  { header: 'Status', key: 'status', width: 15 },

  // Review (27-39)
  { header: 'Reviewer', key: 'review-reviewer', width: 25 },
  { header: 'Photo Check', key: 'review-photo-check', width: 12 },
  { header: 'Identity Document Check', key: 'review-identity-document-check', width: 12 },
  { header: 'Code of Conduct Check', key: 'review-code-of-conduct-check', width: 12 },
  { header: 'Parental Authorization Legalization Check', key: 'review-parental-authorization-legalization-check', width: 15 },
  { header: 'Departure Shuttle (Parental Authorization)', key: 'review-departure-shuttle', width: 15 },
  { header: 'Last Day Exit', key: 'review-last-day-exit', width: 15 },
  { header: 'Proxy Full Name', key: 'review-proxy-full-name', width: 20 },
  { header: 'Proxy Identity Number', key: 'review-proxy-identity-number', width: 15 },
  { header: 'Proxy Phone Number', key: 'review-proxy-phone-number', width: 18 },
  { header: 'Emergency Contact Full Name', key: 'review-emergency-contact-full-name', width: 20 },
  { header: 'Emergency Contact Phone Number', key: 'review-emergency-contact-phone-number', width: 18 },
  { header: 'Medical Notes', key: 'review-medical-notes', width: 30 },
];

export const participantDetailsSheetColumns = [
  { header: 'User Id', key: 'user-id', width: 8 },
  ...applicationsColumns.slice(1).map((column) => ({ ...column, key: `application-${column.key}` })),
  ...participantDetailsColumns.map((column) => ({ ...column, key: `participant-details-${column.key}` })),
];

import { applicationsColumns } from './columns.excel';
import { educationLevelLabelMap, educationFieldLabelMap, regionLabelMap, cityLabelMap, guardianLabelMap, yesNoLabelMap, previousParticipationLabelMap, departureShuttleLabelMap } from '@mdm/shared';

export const applicationsRowFactory = (
  applications: any[],
  configService,
  adminNames: Map<string, string>,
) => {
  const endpoint = configService.get('s3.endpoint');
  const bucketName = configService.get('s3.name');

  return applications.map((application: any) => {
    const team = application?.user?.team;
    const intermediateReports = team?.reports?.filter((report) => report.reportType === 'INTERMEDIATE') ?? [];
    const finalReports = team?.reports?.filter((report) => report.reportType === 'FINAL') ?? [];
    const finalReportLink = (problemNumber: number) => {
      const fileUrl = finalReports.find((report) => report.problemNumber === problemNumber)?.fileUrl;
      return {
        text: fileUrl ? 'link' : ' ',
        hyperlink: fileUrl ? `${endpoint}/${bucketName}/${fileUrl}` : '',
      };
    };

    return {
      id: application?.id,
      firstName: application?.user?.firstName,
      lastName: application?.user?.lastName,
      email: application?.user?.email,
      dateOfBirth: new Date(application?.dateOfBirth),
      identityCardNumber: application?.identityCardNumber,
      city: cityLabelMap[application?.city],
      updatedCity: cityLabelMap[application?.review?.updatedCity],
      region: regionLabelMap[application?.region],
      phoneNumber: application?.phoneNumber,
      allergyOrMedication: application?.allergyOrMedication,
      guardianFullName: application?.guardianFullName,
      guardianPhoneNumber: application?.guardianPhoneNumber,
      relationshipWithGuardian: guardianLabelMap[application?.relationshipWithGuardian],

      educationLevel: educationLevelLabelMap[application?.educationLevel],
      educationField: educationFieldLabelMap[application?.educationField],
      highschool: application?.highschool,
      highschoolCity: cityLabelMap[application?.highschoolCity],
      highschoolRegion: regionLabelMap[application?.highschoolRegion],
      isHighschoolFarFromHome: yesNoLabelMap[application?.isHighschoolFarFromHome],

      hasPreviousExperiences: previousParticipationLabelMap[application?.hasPreviousExperiences],
      previousExperiences: application?.previousExperiences,
      hasPreviousMTYMParticipations: previousParticipationLabelMap[application?.hasPreviousMTYMParticipations],
      previousMTYMParticipations: application?.previousMTYMParticipations,
      motivations: application?.motivations,
      comments: application?.comments,

      fileCnie: {
        text: application?.fileCnieUrl ? 'link' : ' ',
        hyperlink: application?.fileCnieUrl ? `${endpoint}/${bucketName}/${application.fileCnieUrl}` : '',
      },
      filePhoto: {
        text: application?.filePhotoUrl ? 'link' : ' ',
        hyperlink: application?.filePhotoUrl ? `${endpoint}/${bucketName}/${application.filePhotoUrl}` : '',
      },
      fileGrades: {
        text: application?.fileGradesUrl ? 'link' : ' ',
        hyperlink: application?.fileGradesUrl ? `${endpoint}/${bucketName}/${application.fileGradesUrl}` : '',
      },

      status: application?.status?.status,
      reviewer: application?.review?.reviewerId
        ? adminNames.get(String(application.review.reviewerId)) ?? 'Unknown admin'
        : 'Unassigned',

      teamId: application?.user?.team?.id,
      teamName: application?.user?.team?.name,
      teamQuadrigram: application?.user?.team?.quadrigram,
      teamStatus: application?.user?.team?.status,
      teamInterimReportsNumber: team ? intermediateReports.length : undefined,
      teamInterimReportsDecision: application?.user?.team?.review?.intermediateReportDecision,
      teamQualifCenter: application?.user?.team?.qualifCenter,
      teamFinalReportsNumber: team ? finalReports.length : undefined,
      finalReportProblem1: finalReportLink(1),
      finalReportProblem2: finalReportLink(2),
      finalReportProblem3: finalReportLink(3),
      finalReportProblem4: finalReportLink(4),
      defensePreference1: team?.finalReportRanking?.[0],
      defensePreference2: team?.finalReportRanking?.[1],
      defensePreference3: team?.finalReportRanking?.[2],
      defensePreference4: team?.finalReportRanking?.[3],
      parentalAuthorization: {
        text: application?.parentalAuthorizationUrl ? 'link' : ' ',
        hyperlink: application?.parentalAuthorizationUrl ? `${endpoint}/${bucketName}/${application.parentalAuthorizationUrl}` : '',
      },
      parentalAuthorizationCheck: application?.review?.parentalAuthorizationCheck,
      codeOfConduct: {
        text: application?.codeOfConductUrl ? 'link' : ' ',
        hyperlink: application?.codeOfConductUrl ? `${endpoint}/${bucketName}/${application.codeOfConductUrl}` : '',
      },
    };
  });
};

export const participantDetailsRowFactory = (
  participantDetails: any[],
  configService,
  adminNames: Map<string, string>,
  roommateNames: Map<string, string>,
) => {
  const endpoint = configService.get('s3.endpoint');
  const bucketName = configService.get('s3.name');
  const fileLink = (key?: string) => ({
    text: key ? 'link' : ' ',
    hyperlink: key ? `${endpoint}/${bucketName}/${key}` : '',
  });

  /* Rows are written positionally (Object.values), so the key order below
   * must match participantDetailsColumns. */
  return participantDetails.map((details: any) => ({
    gender: details?.gender,
    guardianFullName: details?.guardianFullName,
    guardianPhoneNumber: details?.guardianPhoneNumber,
    secondContactFullName: details?.secondContactFullName,
    secondContactPhoneNumber: details?.secondContactPhoneNumber,
    foodAllergy: details?.foodAllergy,
    nonFoodAllergy: details?.nonFoodAllergy,
    isOnMedication: details?.isOnMedication,
    medication: details?.medication,
    hasIllnessOrDisability: details?.hasIllnessOrDisability,
    illnessOrDisabilityDetails: details?.illnessOrDisabilityDetails,
    hasBeenHospitalized: details?.hasBeenHospitalized,
    specialAccommodations: details?.specialAccommodations,
    specialAccommodationsDetails: details?.specialAccommodationsDetails,

    needDepartureShuttle: departureShuttleLabelMap[details?.needDepartureShuttle] ?? details?.needDepartureShuttle,
    estimatedArrivalTime: details?.estimatedArrivalTime,
    needArrivalShuttle: details?.needArrivalShuttle,
    roommatePreference: roommateNames.get(details?.roommatePreference) ?? details?.roommatePreference,

    haveTalent: details?.haveTalent,
    talentDescription: details?.talentDescription,
    workshops: details?.workshops,

    filePhoto: fileLink(details?.filePhotoUrl),
    fileIdentityDocument: fileLink(details?.fileIdentityDocumentUrl),
    fileCodeOfConduct: fileLink(details?.fileCodeOfConductUrl),
    fileParentalAuthorization: fileLink(details?.fileParentalAuthorizationUrl),

    status: details?.status,

    reviewer: details?.review?.reviewerId
      ? adminNames.get(String(details.review.reviewerId)) ?? 'Unknown admin'
      : null,
    photoCheck: details?.review?.photoCheck,
    identityDocumentCheck: details?.review?.identityDocumentCheck,
    codeOfConductCheck: details?.review?.codeOfConductCheck,
    parentalAuthorizationLegalizationCheck: details?.review?.parentalAuthorizationLegalizationCheck,
    reviewDepartureShuttle: details?.review?.departureShuttle,
    lastDayExit: details?.review?.lastDayExit,
    proxyFullName: details?.review?.proxyFullName,
    proxyIdentityNumber: details?.review?.proxyIdentityNumber,
    proxyPhoneNumber: details?.review?.proxyPhoneNumber,
    emergencyContactFullName: details?.review?.emergencyContactFullName,
    emergencyContactPhoneNumber: details?.review?.emergencyContactPhoneNumber,
    medicalNotes: details?.review?.medicalNotes,
  }));
};

/* Rows of the participant details sheet, as arrays matching
 * participantDetailsSheetColumns: User Id, the user's application row without
 * its id, then the participant details row. `applications` come from
 * ApplicationService.findAllForExport (with their user). */
export const participantDetailsSheetRows = (
  participantDetails: any[],
  applications: any[],
  configService,
  adminNames: Map<string, string>,
  roommateNames: Map<string, string>,
) => {
  const applicationRows = applicationsRowFactory(applications, configService, adminNames);
  const applicationCellsByUserId = new Map(
    applications.map((application, index) => {
      const { id, ...cells } = applicationRows[index];
      return [application?.user?.id, Object.values(cells)];
    }),
  );
  const noApplicationCells = Array(applicationsColumns.length - 1).fill(null);
  const detailsRows = participantDetailsRowFactory(participantDetails, configService, adminNames, roommateNames);

  return participantDetails.map((details, index) => [
    details?.user?.id,
    ...(applicationCellsByUserId.get(details?.user?.id) ?? noApplicationCells),
    ...Object.values(detailsRows[index]),
  ]);
};

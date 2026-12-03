import { WORKSHOPS_ENABLED } from "../config"
import { participantDetailsSchema } from "@/app/schemas/participant-details.schema"

type Step = {
  id: string,
  name: string,
  getValidationFields: (formState?: any) => string[],
}

export const steps: Step[] = [
  {
    id: 'Step 1',
    name: 'Informations Médicales',
    getValidationFields: (formState) => {
      const isOnMedication = formState?.isOnMedication === 'yes'
      const hasIllnessOrDisability = formState?.hasIllnessOrDisability === 'yes'
      const needsSpecialAccommodations = formState?.specialAccommodations === 'yes'

      return [
        'gender',
        'guardianFullName',
        'guardianPhoneNumber',
        'secondContactFullName',
        'secondContactPhoneNumber',
        'foodAllergy',
        'nonFoodAllergy',
        'isOnMedication',
        ...(isOnMedication ? ['medication'] : []),
        'hasIllnessOrDisability',
        ...(hasIllnessOrDisability ? ['illnessOrDisabilityDetails'] : []),
        'hasBeenHospitalized',
        'specialAccommodations',
        ...(needsSpecialAccommodations ? ['specialAccommodationsDetails'] : []),
      ]
    }
  },
  {
    id: 'Step 2',
    name: 'Logistique',
    getValidationFields: (formState) => {
      const comesByOwnMeans = formState?.needDepartureShuttle === 'no'

      return [
        'needDepartureShuttle',
        ...(comesByOwnMeans ? ['estimatedArrivalTime'] : []),
        'needArrivalShuttle',
        'roommatePreference',
      ]
    }
  },
  {
    id: 'Step 3',
    name: 'Activités',
    getValidationFields: (formState) => {
      const haveTalent = formState?.haveTalent === 'yes'

      return [
        'haveTalent',
        ...(haveTalent ? ['talentDescription'] : []),
        ...(WORKSHOPS_ENABLED ? ['workshops'] : []),
      ]
    }
  },
  {
    id: 'Step 4',
    name: 'Uploads',
    getValidationFields: (formState) => {
      const isFileUploaded = (key: string) => !!formState?.[`${key}Url`]

      return ['filePhoto', 'fileIdentityDocument', 'fileCodeOfConduct', 'fileParentalAuthorization']
        .filter((key) => !isFileUploaded(key))
    }
  },
  {
    id: 'Step 5',
    name: 'Validation',
    getValidationFields: () => (['termsAgreement'])
  }
];

export const countCompletedSteps = (values: any) => {
  const result = participantDetailsSchema.safeParse(values)
  const invalidFields = new Set(
    result.success ? [] : result.error.issues.map((issue) => String(issue.path[0]))
  )

  return steps.filter((step) =>
    step.getValidationFields(values).every((field) => !invalidFields.has(field))
  ).length
}

export { MedicalInformationStep } from "./medical-information.step"
export { LogisticsStep } from "./logistics.step"
export { ActivitiesStep } from "./activities.step"
export { UploadStep } from './upload.step'
export { ValidationStep } from './validation.step'

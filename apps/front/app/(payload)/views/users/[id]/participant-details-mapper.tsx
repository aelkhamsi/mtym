import {
  departureShuttleLabelMap,
  foodAllergyLabelMap,
  genderLabelMap,
  nonFoodAllergyLabelMap,
  yesNoLabelMap,
} from "@mdm/shared"
import { ReactNode } from "react"
import FilePreviewButton from "../../components/file/file-preview-button"
import { Field } from "./application-mapper"

export type ParticipantDetailsSections = {
  medical: Field[]
  logistics: Field[]
  activities: Field[]
  documents: Field[]
}

const valueOf = (value?: string | null): ReactNode =>
  value === undefined || value === null || value === '' ? null : value

const labelOf = (labelMap: Record<string, string>, value?: string | null): ReactNode =>
  valueOf(value) === null ? null : (labelMap[value as string] ?? value)

const parseArray = (value?: string | null): string[] => {
  try {
    const parsed = JSON.parse(value ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const listOf = (labelMap: Record<string, string>, value?: string | null): ReactNode => {
  const values = parseArray(value)
  return values.length ? values.map((entry) => labelMap[entry] ?? entry).join(', ') : null
}

const fileOf = (filename?: string | null): ReactNode =>
  filename ? <FilePreviewButton filename={filename} /> : null

export function getParticipantDetailsSections(
  participantDetails?: any,
): ParticipantDetailsSections {
  if (!participantDetails) {
    return {
      medical: [],
      logistics: [],
      activities: [],
      documents: [],
    }
  }

  const details = participantDetails

  return {
    medical: [
      { label: "Gender", value: labelOf(genderLabelMap, details.gender) },
      { label: "Guardian Full Name", value: valueOf(details.guardianFullName) },
      { label: "Guardian Phone Number", value: valueOf(details.guardianPhoneNumber) },
      { label: "Second Contact Full Name", value: valueOf(details.secondContactFullName) },
      { label: "Second Contact Phone Number", value: valueOf(details.secondContactPhoneNumber) },
      { label: "Food Allergies / Diet", value: listOf(foodAllergyLabelMap, details.foodAllergy) },
      { label: "Non-Food Allergies", value: listOf(nonFoodAllergyLabelMap, details.nonFoodAllergy) },
      { label: "Is On Medication", value: labelOf(yesNoLabelMap, details.isOnMedication) },
      { label: "Medication", value: valueOf(details.medication) },
      { label: "Chronic Illness or Disability", value: labelOf(yesNoLabelMap, details.hasIllnessOrDisability) },
      { label: "Illness or Disability Details", value: valueOf(details.illnessOrDisabilityDetails) },
      { label: "Has Been Hospitalized", value: labelOf(yesNoLabelMap, details.hasBeenHospitalized) },
      { label: "Special Needs", value: labelOf(yesNoLabelMap, details.specialAccommodations) },
      { label: "Special Needs Details", value: valueOf(details.specialAccommodationsDetails) },
    ],

    logistics: [
      { label: "Departure Shuttle", value: labelOf(departureShuttleLabelMap, details.needDepartureShuttle) },
      { label: "Estimated Arrival Time", value: valueOf(details.estimatedArrivalTime) },
      { label: "Return Shuttle", value: labelOf(yesNoLabelMap, details.needArrivalShuttle) },
      {
        label: "Roommate Preference",
        value: details.roommate
          ? `${details.roommate.firstName} ${details.roommate.lastName} (#${details.roommate.id})`
          : valueOf(details.roommatePreference),
      },
    ],

    activities: [
      { label: "Talent Show", value: labelOf(yesNoLabelMap, details.haveTalent) },
      { label: "Talent Description", value: valueOf(details.talentDescription) },
    ],

    documents: [
      { label: "Photo", value: fileOf(details.filePhotoUrl) },
      { label: "Identity Document", value: fileOf(details.fileIdentityDocumentUrl) },
      { label: "Code of Conduct", value: fileOf(details.fileCodeOfConductUrl) },
      { label: "Parental Authorization", value: fileOf(details.fileParentalAuthorizationUrl) },
    ],
  }
}

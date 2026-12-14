import { z } from "zod"

/* Admin review of participant details. Nothing is required: a reviewer can
 * save a partial review, and null means "not reviewed yet". */
const documentCheck = z.enum(["VALID", "NOT_VALID"]).nullable().optional()
const optionalText = z.string().nullable().optional()

export const participantDetailsReviewSchema = z.object({
  photoCheck: documentCheck,
  identityDocumentCheck: documentCheck,
  codeOfConductCheck: documentCheck,
  parentalAuthorizationLegalizationCheck: documentCheck,
  departureShuttle: z.enum(["YES", "NO"]).nullable().optional(),
  lastDayExit: z.enum(["SHUTTLE", "LEAVES_ALONE", "PARENT_PICKUP", "PROXY"]).nullable().optional(),
  proxyFullName: optionalText,
  proxyIdentityNumber: optionalText,
  proxyPhoneNumber: optionalText,
  emergencyContactFullName: optionalText,
  emergencyContactPhoneNumber: optionalText,
  medicalNotes: optionalText,
})

export type ParticipantDetailsReview = z.infer<typeof participantDetailsReviewSchema>

export const participantDetailsReviewDefaultValues: ParticipantDetailsReview = {
  photoCheck: null,
  identityDocumentCheck: null,
  codeOfConductCheck: null,
  parentalAuthorizationLegalizationCheck: null,
  departureShuttle: null,
  lastDayExit: null,
  proxyFullName: null,
  proxyIdentityNumber: null,
  proxyPhoneNumber: null,
  emergencyContactFullName: null,
  emergencyContactPhoneNumber: null,
  medicalNotes: null,
}

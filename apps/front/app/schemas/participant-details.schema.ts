import { isValidPhoneNumber } from "react-phone-number-input";
import { ZodSchema, z } from "zod";
import { workshopOptions } from "@mdm/shared";

const MAX_UPLOAD_SIZE = 1024 * 1024 * 3; // 3MB
const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const ACCEPTED_FILE_TYPES = [...ACCEPTED_IMAGE_TYPES, 'application/pdf'];

const hasFile = (files: any) => !!files?.length

export const zodFileValidation = z.any()
  .refine(files => files?.length == 1, 'Ce fichier est obligatoire.')
  .refine(files => files ? ACCEPTED_FILE_TYPES.includes(files[0]?.type) : true, { message: 'Formats acceptés : PNG, JPEG, WEBP ou PDF.' })
  .refine(files => files ? files[0]?.size <= MAX_UPLOAD_SIZE : true, 'Le fichier doit faire moins de 3 Mo.')

const zodImageValidation = z.any()
  .refine(files => files?.length == 1, 'Ce fichier est obligatoire.')
  .refine(files => files ? ACCEPTED_IMAGE_TYPES.includes(files[0]?.type) : true, { message: 'Formats acceptés : PNG, JPEG ou WEBP.' })
  .refine(files => files ? files[0]?.size <= MAX_UPLOAD_SIZE : true, 'Le fichier doit faire moins de 3 Mo.')

const zodOptionalFileValidation = z.any()
  .refine(files => !hasFile(files) || ACCEPTED_FILE_TYPES.includes(files[0]?.type), { message: 'Formats acceptés : PNG, JPEG, WEBP ou PDF.' })
  .refine(files => !hasFile(files) || files[0]?.size <= MAX_UPLOAD_SIZE, 'Le fichier doit faire moins de 3 Mo.')

const yesNo = z.enum(["yes", "no"], { message: "Choisissez une option" })
const fullName = z.string().min(1, { message: 'Entrez une valeur' }).max(50, { message: "Maximum 50 caractères" })
const phoneNumber = z.string().refine(isValidPhoneNumber, { message: "Numéro de téléphone invalide" })
const longText = z.string()
  .min(1, { message: 'Entrez une valeur' })
  .max(1000, { message: "Maximum 1000 caractères" })
  .refine(text => text.trim().split(/\s+/).length <= 100, { message: "Le texte ne doit pas dépasser 100 mots" })

/* Conditional follow-up fields (e.g. `medication` when `isOnMedication` is
 * 'yes') are declared as required here and only validated when relevant:
 * each step lists the fields to check in `steps[i].getValidationFields`. */
export const participantDetailsSchema: ZodSchema = z.object({
  /* Step 1: Medical information */
  gender: z.enum(["female", "male"], { message: "Choisissez une option" }),
  guardianFullName: fullName,
  guardianPhoneNumber: phoneNumber,
  secondContactFullName: fullName,
  secondContactPhoneNumber: phoneNumber,

  foodAllergy: z.array(z.string()).nonempty({ message: 'Choisissez une option' }),
  nonFoodAllergy: z.array(z.string()).nonempty({ message: 'Choisissez une option' }),

  isOnMedication: yesNo,
  medication: longText,
  filePrescription: zodOptionalFileValidation,

  hasIllnessOrDisability: yesNo,
  illnessOrDisabilityDetails: longText,

  hasBeenHospitalized: yesNo,

  specialAccommodations: yesNo,
  specialAccommodationsDetails: longText,

  /* Step 2: Logistics */
  needDepartureShuttle: z.enum(["10h", "12h30", "no"], { message: "Choisissez une option" }),
  estimatedArrivalTime: z.string()
    .regex(/^\d{2}:\d{2}$/, { message: 'Entrez une heure' })
    .refine(time => time < '15:00', { message: "L'arrivée doit avoir lieu avant 15h." }),
  needArrivalShuttle: yesNo,
  roommatePreference: z.string().max(100, { message: "Maximum 100 caractères" }).optional(),

  /* Step 3: Activities */
  haveTalent: yesNo,
  talentDescription: longText,
  workshops: z.array(z.string()).length(workshopOptions.length, { message: 'Vous devez classer tous les workshops' }),

  /* Step 4: Uploads */
  filePhoto: zodImageValidation,
  fileIdentityDocument: zodFileValidation,
  fileCodeOfConduct: zodFileValidation,
  fileParentalAuthorization: zodFileValidation,

  /* Step 5: Validation */
  termsAgreement: z.boolean().default(false).refine(value => value === true, { message: "Vous devez certifier que les informations fournies sont exactes." }),
})

export const participantDetailsDefautValues = {
  /* Step 1: Medical information */
  gender: '',
  guardianFullName: '',
  guardianPhoneNumber: '',
  secondContactFullName: '',
  secondContactPhoneNumber: '',

  foodAllergy: [],
  nonFoodAllergy: [],

  isOnMedication: '',
  medication: '',
  filePrescription: undefined,

  hasIllnessOrDisability: '',
  illnessOrDisabilityDetails: '',

  hasBeenHospitalized: '',

  specialAccommodations: '',
  specialAccommodationsDetails: '',

  /* Step 2: Logistics */
  needDepartureShuttle: '',
  estimatedArrivalTime: '',
  needArrivalShuttle: '',
  roommatePreference: '',

  /* Step 3: Activities */
  haveTalent: '',
  talentDescription: '',
  workshops: [],

  /* Step 4: Uploads */
  filePhoto: undefined,
  fileIdentityDocument: undefined,
  fileCodeOfConduct: undefined,
  fileParentalAuthorization: undefined,

  /* Step 5: Validation */
  termsAgreement: false,
}

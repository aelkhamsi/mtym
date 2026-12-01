const arrayFields = ['foodAllergy', 'nonFoodAllergy', 'workshops']

/* Form fields holding a FileList, each persisted as `${field}Url` (S3 key)
 * once uploaded. `prefix` names the uploaded file. */
export const fileFields = [
  { field: 'filePhoto', prefix: 'photo' },
  { field: 'fileIdentityDocument', prefix: 'identityDocument' },
  { field: 'fileCodeOfConduct', prefix: 'codeOfConduct' },
  { field: 'fileParentalAuthorization', prefix: 'parentalAuthorization' },
  { field: 'filePrescription', prefix: 'prescription' },
] as const

const parseArray = (value: any) => {
  if (Array.isArray(value)) return value
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const parseFormData = (participantDetails: any) => {
  const newObject = {} as any;
  Object.keys(participantDetails).forEach((key) => {
    newObject[key] = arrayFields.includes(key)
      ? parseArray(participantDetails[key])
      : participantDetails[key]===null ? "" : participantDetails[key]
  });
  return newObject;
}

export const stringifyFormData = (participantDetails: any) => {
  const newObject = {} as any;
  Object.keys(participantDetails).forEach((key) => {
    newObject[key] = arrayFields.includes(key)
      ? JSON.stringify(participantDetails[key])
      : participantDetails[key]
  });
  return newObject;
}

export const excludeFileFields = (participantDetails: any) => {
  const { status, termsAgreement, ...keep } = participantDetails
  fileFields.forEach(({ field }) => delete keep[field])
  return keep
}

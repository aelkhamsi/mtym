import { computeSHA256, generateFileName, getUploadFolderName } from '@/app/utils/file.utils'
import { User } from '@mdm/types';
import { getSignedURL, uploadFile } from '@/app/api/MediaApi';
import { excludeFileFields, fileFields, stringifyFormData } from '../serialization';
import { postParticipantDetails, putParticipantDetails } from '@/app/api/ParticipantDetailsApi';

type FileToUpload = {
  field: string,
  file: File | undefined,
}

export const useFileUpload = () => {
  const getUploadFolder = (user: User|undefined) =>
    `participant-details/${getUploadFolderName(user?.firstName, user?.lastName)}`

  /* Renames every newly selected file to `${prefix}_${random}.${ext}`;
   * fields left untouched yield `file: undefined`. */
  const getFiles = (formData: any): FileToUpload[] =>
    fileFields.map(({ field, prefix }) => {
      const files = formData?.[field]
      if (!files?.length) return { field, file: undefined }

      const extension = files[0]?.name.split('.').pop()
      return {
        field,
        file: new File(
          [files[0]],
          `${prefix}_${generateFileName()}.${extension}`,
          { type: files[0]?.type },
        ),
      }
    })

  const uploadFiles = async (
    files: FileToUpload[],
    user: User|undefined
  ) => {
    const uploadFolderName = getUploadFolder(user);

    for (const { file } of files) {
      if (file) {
        const checksum = await computeSHA256(file);
        const signedURLResponse = await getSignedURL(`${uploadFolderName}/${file.name}`, file.type, file.size, checksum) as any;
        await uploadFile(signedURLResponse?.url, file) as any;
      }
    }
  }

  const updateParticipantDetailsFiles = async (
    formData: any,
    files: FileToUpload[],
    user: User|undefined
  ) => {
    const uploadFolderName = getUploadFolder(user);
    const fileUrls = Object.fromEntries(
      files.map(({ field, file }) => [
        `${field}Url`,
        file ? `${uploadFolderName}/${file.name}` : (formData?.[`${field}Url`] || null),
      ])
    )

    const result = await putParticipantDetails(formData?.id, fileUrls) as any

    if (result?.statusCode !== 200) {
      await postParticipantDetails({
        ...excludeFileFields(stringifyFormData(formData)),
        ...fileUrls,
      }) as any
    }
  }

  return {
    getFiles,
    uploadFiles,
    updateParticipantDetailsFiles,
  }
}

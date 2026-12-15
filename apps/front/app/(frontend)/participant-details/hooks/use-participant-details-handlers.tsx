
import { User } from '@mdm/types';
import { useState } from 'react';
import { toast } from "@mdm/ui";
import { excludeFileFields, stringifyFormData } from '../serialization';
import { useFileUpload } from './use-file-upload';
import { UseFormReturn } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { postParticipantDetails, putParticipantDetails } from '@/app/api/ParticipantDetailsApi';
import { countCompletedSteps, steps } from '../form/steps';

export const useParticipantDetailsHandlers = (
  user: User|undefined
) => {
  const router = useRouter()
  const [isFormLoading, setIsFormLoading] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [error, setError] = useState<any>(undefined);
  const {
    getFiles,
    uploadFiles,
    updateParticipantDetailsFiles,
  } = useFileUpload()

  const uploadNewFiles = async (formData: any, participantDetailsId?: number) => {
    const files = getFiles(formData)
    if (!files.some(({ file }) => file)) return

    await uploadFiles(files, user)
    await updateParticipantDetailsFiles({ ...formData, id: participantDetailsId ?? formData?.id }, files, user)
  }

  const onSubmit = async (form: UseFormReturn) => {
    const formData = form.watch()
    setIsFormLoading(true);

    try {
      const participantDetailsResponse = await postParticipantDetails({
        ...excludeFileFields(stringifyFormData(formData)),
        completedSteps: steps.length,
      }) as any;

      if (participantDetailsResponse?.statusCode !== 200) {
        throw new Error(participantDetailsResponse?.message ?? 'Post of participant details failed')
      }

      // Upload files
      await uploadNewFiles(formData, participantDetailsResponse?.id)

      toast({
        title: 'Participant details created with success',
        description: 'You can access your current informations in your profile page',
      });

      await putParticipantDetails(participantDetailsResponse?.id, {
        status: user?.participantDetails?.status === 'INFO_NEEDED' ? 'UPDATED' : 'COMPLETE'
      })

      router.push('/profile/national-tournament')
      setTimeout(() => {
        window.location.reload();
      }, 1000)
    } 
    catch(err: any) 
    {
      setError(err);
      setShowErrorDialog(true);
    } 
    finally 
    {
      setIsFormLoading(false);
    }
  }

  const onSave = async (form: UseFormReturn) => {
    const participantDetails = form.watch()

    try {
      const participantDetailsResponse = await postParticipantDetails({
        ...excludeFileFields(stringifyFormData(participantDetails)),
        completedSteps: countCompletedSteps(participantDetails),
      }) as any;

      if (participantDetailsResponse?.statusCode !== 200) {
        throw new Error(participantDetailsResponse?.message ?? 'Post of participant details failed')
      }

      // Upload files
      await uploadNewFiles(participantDetails, participantDetailsResponse?.id)

      if (user?.participantDetails?.status === 'INFO_NEEDED') {
        await putParticipantDetails(participantDetailsResponse?.id, {status: 'UPDATED'})
      }

      toast({
        title: 'Participant Details saved successfully',
        description: 'You can access your current details in your profile page',
      });
      
      router.push('/profile/national-tournament')
      setTimeout(() => {
        window.location.reload();
      }, 1000)
    } catch(err: any) {
      setError(err);
      setShowErrorDialog(true);
    }
  }

  const onError = async (errors: any) => {}

  return {
    onSubmit,
    onSave,
    onError,
    isFormLoading,
    setIsFormLoading,
    showErrorDialog,
    setShowErrorDialog,
    error,
    setError,
  }
}

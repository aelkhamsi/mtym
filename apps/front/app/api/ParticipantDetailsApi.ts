import type { ParticipantDetailsReview } from "@/app/schemas/participant-details-review.schema";
import ApiMethods from "./ApiMethods";

export const postParticipantDetails = (participantDetails: any) => {
  const url = '/participant-details';
  const body = {...participantDetails};
  return ApiMethods.post(url, {body});
}

export const putParticipantDetails = (id: number, partialParticipantDetails: any) => {
  const url = `/participant-details/${id}`;
  const body = {...partialParticipantDetails};
  return ApiMethods.put(url, {body});
}

export const deleteParticipantDetails = (id: number) => {
  const url = `/participant-details/${id}`;
  return ApiMethods.delete(url);
}

export const getFinalistsParticipantDetails = (cookie?: string) => {
  const url = '/participant-details/finalists';
  return ApiMethods.get(url, {cookie});
}

export const putParticipantDetailsStatus = (
  id: number,
  status: 'DRAFTED' | 'COMPLETE' | 'INFO_NEEDED' | 'UPDATED' | 'VALIDATED' | 'CONV_SENT',
) => {
  const url = `/participant-details/${id}/status`;
  const body = {status};
  return ApiMethods.put(url, {body});
}

export const putParticipantDetailsReview = (
  participantDetailsId: number,
  partialReview: { reviewerId?: string | null } & Partial<ParticipantDetailsReview>,
) => {
  const url = `/participant-details/review/${participantDetailsId}`;
  const body = {...partialReview};
  return ApiMethods.put(url, {body});
}

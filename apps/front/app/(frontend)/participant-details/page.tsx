"use client"

import { useAtomValue } from "jotai";
import { ParticipantDetailsForm } from "./form/participant-details-form";
import { ProfileSkeleton } from "@mdm/ui"
import { useRouter } from "next/navigation"
import { teamAtom } from "@/app/store/teamAtom";
import { applicationAtom } from "@/app/store/applicationAtom";
import { userAtom } from "@/app/store/userAtom";

export default function ParticipantDetailsPage() {
  const router = useRouter()
  const user = useAtomValue(userAtom)
  const application = useAtomValue(applicationAtom)
  const team = useAtomValue(teamAtom)
  const teamStatus = team?.status
  const applicationStatus = application?.status?.status

  if (!user) {
    return <ProfileSkeleton />;
  }

  if (applicationStatus !== 'FINALIST' || teamStatus !== 'FINALIST') {
    router.push('/')
    return
  }

  return <ParticipantDetailsForm user={user} />;
}
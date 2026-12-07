"use client"

import { Separator } from "@mdm/ui"
import { useAtomValue } from "jotai";
import { useRouter } from "next/navigation";
import { applicationAtom } from "@/app/store/applicationAtom";
import { teamAtom } from "@/app/store/teamAtom";
import ParticipantDetailsSection from "./components/ParticipantDetailsSection";

export default function NationalTournamentPage() {
  const router = useRouter()
  const application = useAtomValue(applicationAtom)
  const team = useAtomValue(teamAtom)
  const applicationStatus = application?.status?.status
  const teamStatus = team?.status

  if (applicationStatus !== 'FINALIST' || teamStatus !== 'FINALIST') {
    router.push('/profile/account')
    return
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-lg font-medium">Tournoi national</div>
        <p className="text-sm text-muted-foreground">
          C&apos;est ici que vous trouverez le formulaire participant à compléter.
        </p>
      </div>

      <Separator className="h-1" />

      <ParticipantDetailsSection />
    </div>
  )
}

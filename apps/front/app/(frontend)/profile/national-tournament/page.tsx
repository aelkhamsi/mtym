"use client"

import { Separator, Tabs, TabsContent, TabsList, TabsTrigger } from "@mdm/ui"
import { useAtomValue } from "jotai";
import { useRouter } from "next/navigation";
import { applicationAtom } from "@/app/store/applicationAtom";
import { teamAtom } from "@/app/store/teamAtom";
import ParticipantDetailsSection from "./components/ParticipantDetailsSection";
import ReportsSection, { isNationalReportMissing, nationalReports } from "./components/ReportsSection";
import type { NationalReportKind } from "@/app/api/TeamApi";
import { canUpload } from "./deadlines";

const MissingDot = () => (
  <span title="Éléments manquants" className="ml-2 inline-block h-2 w-2 rounded-full bg-red-500" />
)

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

      <Tabs defaultValue="final-work">
        <TabsList>
          {(Object.keys(nationalReports) as NationalReportKind[]).map((kind) => (
            <TabsTrigger
              key={kind}
              className="data-[state=active]:bg-[#F6A806] data-[state=active]:text-white"
              value={kind}
            >
              {nationalReports[kind].title}
              {isNationalReportMissing(team?.reports, kind) && <MissingDot />}
            </TabsTrigger>
          ))}
        </TabsList>

        {(Object.keys(nationalReports) as NationalReportKind[]).map((kind) => (
          <TabsContent key={kind} value={kind} className="mt-6 space-y-6">
            <ReportsSection kind={kind} canUpload={canUpload[kind]} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

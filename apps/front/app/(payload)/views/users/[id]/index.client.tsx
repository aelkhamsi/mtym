"use client"

import { useEffect, useState } from "react"
import { useAtomValue } from "jotai"
import { applicationsAtom } from "@/app/store/admin/applicationsAtom"
import ReviewerPanel from "./layout/ReviewerPanel"
import Header from "./layout/Header"
import { AdminOption } from "../../applications/components/table/columns"
import { ProfileSkeleton } from "@mdm/ui"
import ApplicationPanel from "./layout/ApplicationPanel"
import TeamPanel from "./layout/TeamPanel"
import ParticipantDetailsPanel from "./layout/ParticipantDetailsPanel"

export default function UserDetailsClient({
  applicationId,
  admins,
  loadError,
}:{
  applicationId: number|undefined,
  admins: AdminOption[],
  loadError?: string,
}) {
  const applications = useAtomValue(applicationsAtom)
  const [application, setApplication] = useState<any>(undefined);

  /* Read the application back from the atom, so that edits made by the
   * reviewer panel and header (status, reviewer, emails) show up here. */
  useEffect(() => {
    if (!applicationId || !applications || !Array.isArray(applications)) return;

    const searchResult = applications.find((application: any) => application?.id === applicationId)
    setApplication(searchResult)
  }, [applicationId, applications])

  if (loadError) {
    return (
      <div className="rounded-md border border-red-300 bg-red-50 p-6 text-red-800">
        <p className="font-semibold">{loadError}</p>
        <p className="mt-2 text-sm">Reload the page. If it persists, log out of any participant session on this browser and try again.</p>
      </div>
    )
  }

  if (!application) {
    return <ProfileSkeleton />
  }

  return (
    <div className="w-full space-y-10">
      <Header application={application} admins={admins}/>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <CandidateTabs application={application} team={application?.user?.team} />

        <div className="sticky lg:mt-16 h-fit">
          <ReviewerPanel application={application} />
        </div>
      </div>
    </div>
  )
}

function CandidateTabs({ application, team }:{ application: any, team: any }) {
  const [tab, setTab] = useState("application");

  return (
    <div className="space-y-4">
      <div className="flex gap-2 border-b" style={{ borderColor: "var(--theme-elevation-250)" }}>
        {[
          { id: "application", label: "Application" },
          { id: "participant-details", label: "Participant Details" },
          { id: "team", label: "Team" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px px-5 py-3 text-lg font-semibold rounded-t-lg border transition-colors ${
              tab === t.id
                ? "text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
            style={tab === t.id
              ? { backgroundColor: "#F6A806", borderColor: "#F6A806", color: "black" }
              : { backgroundColor: "var(--theme-elevation-50)", borderColor: "var(--theme-elevation-250)" }
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "application" && <ApplicationPanel application={application} />}
      {tab === "participant-details" &&
        <ParticipantDetailsPanel participantDetails={application?.user?.participantDetails} />
      }
      {tab === "team" && <TeamPanel team={team} />}
    </div>
  );
}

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
import PageTabs from "./layout/PageTabs"

export default function UserDetailsClient({
  applicationId,
  admins,
  loadError,
  initialTab,
  initialReviewTab,
}:{
  applicationId: number|undefined,
  admins: AdminOption[],
  loadError?: string,
  initialTab?: string,
  initialReviewTab?: string,
}) {
  const applications = useAtomValue(applicationsAtom)
  const [application, setApplication] = useState<any>(undefined);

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
      <Header application={application} />

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <CandidateTabs application={application} team={application?.user?.team} initialTab={initialTab} />

        <div className="sticky h-fit">
          <ReviewerPanel application={application} admins={admins} initialTab={initialReviewTab} />
        </div>
      </div>
    </div>
  )
}

function CandidateTabs({
  application,
  team,
  initialTab,
}:{
  application: any,
  team: any,
  initialTab?: string,
}) {
  const [tab, setTab] = useState(initialTab ?? "application");

  return (
    <div className="space-y-4">
      <PageTabs
        tabs={[
          { id: "application", label: "Application" },
          { id: "participant-details", label: "Participant Details" },
          { id: "team", label: "Team" },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "application" && <ApplicationPanel application={application} />}
      {tab === "participant-details" &&
        <ParticipantDetailsPanel participantDetails={application?.user?.participantDetails} />
      }
      {tab === "team" && <TeamPanel team={team} />}
    </div>
  );
}

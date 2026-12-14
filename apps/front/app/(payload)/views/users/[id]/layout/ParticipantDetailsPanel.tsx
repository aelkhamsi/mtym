'use client'

import {
  Card,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@mdm/ui"
import { useState } from "react"
import { useSetAtom } from "jotai"
import { applicationsAtom } from "@/app/store/admin/applicationsAtom"
import ParticipantDetailsStatus from "../../../participant-details/components/table/participant-details-status"
import { getParticipantDetailsSections } from "../participant-details-mapper"
import { ApplicationTab } from "./ApplicationPanel"
import PanelHeader from "./PanelHeader"

const ParticipantDetailsPanel = ({
  participantDetails,
}:{
  participantDetails: any
}) => {
  const [tab, setTab] = useState("medical")
  const setApplications = useSetAtom(applicationsAtom)

  if (!participantDetails) {
    return (
      <Card className="px-6 py-10 text-center text-muted-foreground italic">
        This participant has not started the participant form yet.
      </Card>
    )
  }

  const sections = getParticipantDetailsSections(participantDetails)

  /* This page reads the participant details from the application in
   * applicationsAtom: write the new status there so the page updates. */
  const onStatusChange = (status: string) => setApplications((applications: any) =>
    (applications ?? []).map((application: any) =>
      application?.user?.participantDetails?.id === participantDetails.id
        ? {
            ...application,
            user: {
              ...application.user,
              participantDetails: { ...application.user.participantDetails, status },
            },
          }
        : application
    )
  )

  return (
    <Card>
      <PanelHeader
        statusControl={
          <ParticipantDetailsStatus
            participantDetailsId={participantDetails.id}
            status={participantDetails.status ?? 'DRAFTED'}
            onStatusChange={onStatusChange}
          />
        }
        dates={[
          { label: 'Started', value: participantDetails.createdAt },
          { label: 'Last saved', value: participantDetails.updatedAt },
        ]}
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-full justify-start">
          <TabsTrigger className="text-md" value="medical"> Medical </TabsTrigger>
          <TabsTrigger className="text-md" value="logistics"> Logistics </TabsTrigger>
          <TabsTrigger className="text-md" value="activities"> Activities </TabsTrigger>
          <TabsTrigger className="text-md" value="documents"> Documents </TabsTrigger>
        </TabsList>

        <TabsContent value="medical">
          <ApplicationTab title="Medical Information" fields={sections.medical} />
        </TabsContent>

        <TabsContent value="logistics">
          <ApplicationTab title="Logistics" fields={sections.logistics} />
        </TabsContent>

        <TabsContent value="activities">
          <ApplicationTab title="Activities" fields={sections.activities} />
        </TabsContent>

        <TabsContent value="documents">
          <ApplicationTab title="Documents" fields={sections.documents} />
        </TabsContent>
      </Tabs>
    </Card>
  )
}

export default ParticipantDetailsPanel

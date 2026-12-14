'use client'

import {
  Card,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@mdm/ui"
import { useState } from "react"
import { getParticipantDetailsSections } from "../participant-details-mapper"
import { ApplicationTab } from "./ApplicationPanel"
import PanelHeader from "./PanelHeader"

const getStatusClassname = (status?: string) => {
  switch (status) {
    case 'COMPLETE':
      return 'bg-[#006644] text-white'
    case 'DRAFTED':
    default:
      return 'bg-gray-300 text-black'
  }
}

const ParticipantDetailsPanel = ({
  participantDetails,
}:{
  participantDetails: any
}) => {
  const [tab, setTab] = useState("medical")

  if (!participantDetails) {
    return (
      <Card className="px-6 py-10 text-center text-muted-foreground italic">
        This participant has not started the participant form yet.
      </Card>
    )
  }

  const sections = getParticipantDetailsSections(participantDetails)

  return (
    <Card>
      <PanelHeader
        status={participantDetails.status ?? 'DRAFTED'}
        statusClassName={getStatusClassname(participantDetails.status)}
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

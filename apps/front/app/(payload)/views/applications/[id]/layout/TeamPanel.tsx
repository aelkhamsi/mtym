'use client'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@mdm/ui"
import { Field } from "../application-mapper"
import { getTeamFields } from "../team-mapper"
import { getStatusClassname, Status } from "../../../teams/components/team-status"
import PanelHeader from "./PanelHeader"

const TeamPanel = ({
  team,
}:{
  team: any
}) => {
  if (!team) return
  const teamFields = getTeamFields(team)
  
  return (
    <Card>
      <PanelHeader
        status={team.status}
        statusClassName={team.status ? getStatusClassname(team.status as Status, 'sm') : undefined}
        dates={[
          { label: 'Created', value: team.createdAt },
          { label: 'Last updated', value: team.updatedAt },
        ]}
      />

      <div className="divide-y rounded-lg border">
        {teamFields.map((field, index) => (
          <TeamField key={`field_${index}`} field={field} />
        ))}
      </div>
    </Card>
  )
}

const TeamField = ({
  field,
}:{
  field: Field,
}) => {
  return (
    <div
      key={field.label}
      className="grid grid-cols-[220px_1fr] gap-4 px-6 py-4"
    >
      <div className="text-muted-foreground">
        {field.label}
      </div>

      <div>
        {field.value ?? (
          <span className="text-muted-foreground italic">
            (empty)
          </span>
        )}
      </div>
    </div>
  )
}

export default TeamPanel
"use client"

import { ColumnDef } from '@tanstack/react-table'
import ParticipantDetailsStatus, { Status } from './participant-details-status'
import { Button } from '@mdm/ui'
import UserDetailsButton from '../../../components/user-details-button'
import { ArrowUpDown } from 'lucide-react'
import { ParticipantDetailsReviewer } from './participant-details-reviewer'

export type AdminOption = { id: string; label: string }

export type ParticipantDetailsRow = {
  /* Participant details id: null while the participant has not started the form */
  id: number | null
  /* Used by "Show Details", which opens the user page */
  userId: number
  firstName: string,
  lastName: string,
  email: string,
  status: Status,
  reviewerId: string | null,
}

export const getColumns = (admins: AdminOption[]): ColumnDef<ParticipantDetailsRow>[] => [
  {
    accessorKey: "userId",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          User Id
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    filterFn: "equalsString"
  },
  {
    accessorKey: "firstName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          First Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: "lastName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Last Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: "email",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Email
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: "status",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <ParticipantDetailsStatus
        participantDetailsId={row.original.id}
        status={row.original.status}
      />
    ),
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "reviewerId",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Reviewer
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <ParticipantDetailsReviewer
        participantDetailsId={row.original.id}
        reviewerId={row.original.reviewerId}
        admins={admins}
      />
    ),
    filterFn: (row, _, value: string[]) =>
      value.includes(row.original.reviewerId ?? "__unassigned__"),
  },
  {
    id: "actionButton",
    cell: ({ row }) => {
      return <div className='flex justify-end'>
        <UserDetailsButton userId={row.original?.userId} tab="participant-details" />
      </div>
    }
  },
]

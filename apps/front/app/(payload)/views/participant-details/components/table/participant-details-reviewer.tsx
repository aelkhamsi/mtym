"use client"

import { useState } from "react"
import { useAtom } from "jotai"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from "@mdm/ui"
import { participantDetailsAtom } from "@/app/store/admin/participantDetailsAtom"
import { putParticipantDetailsReview } from "@/app/api/ParticipantDetailsApi"
import type { AdminOption } from "./columns"

const UNASSIGNED = "__unassigned__"

/* Disabled while the participant has not started the form: the review is
 * attached to the participant details record.
 * By default the new reviewer is written to participantDetailsAtom (the
 * participant details table); pages holding the record elsewhere pass
 * onReviewerChange to update their own copy instead. */
export function ParticipantDetailsReviewer({
  participantDetailsId,
  reviewerId,
  admins,
  onReviewerChange,
}: {
  participantDetailsId: number | null
  reviewerId: string | null
  admins: AdminOption[]
  onReviewerChange?: (reviewerId: string | null) => void
}) {
  const [participantDetails, setParticipantDetails] = useAtom(participantDetailsAtom)
  const [saving, setSaving] = useState(false)

  const handleChange = async (value: string) => {
    if (!participantDetailsId) return
    const nextReviewerId = value === UNASSIGNED ? null : value

    setSaving(true)
    try {
      const response = await putParticipantDetailsReview(participantDetailsId, {
        reviewerId: nextReviewerId,
      }) as any
      if (response?.statusCode >= 400) throw new Error()

      if (onReviewerChange) {
        onReviewerChange(nextReviewerId)
      } else {
        setParticipantDetails(participantDetails.map((entry: any) =>
          entry.id === participantDetailsId
            ? {
                ...entry,
                review: {
                  ...entry.review,
                  reviewerId: nextReviewerId,
                },
              }
            : entry
        ))
      }
      toast({ title: "Reviewer updated" })
    } catch {
      toast({ title: "Could not update reviewer", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Select
      value={reviewerId ?? UNASSIGNED}
      onValueChange={handleChange}
      disabled={saving || !participantDetailsId}
    >
      <SelectTrigger
        className="w-[14rem]"
        style={{
          backgroundColor: "var(--theme-input-bg)",
          color: "var(--theme-text)",
        }}
        title={!participantDetailsId ? "The participant has not started the form yet" : undefined}
      >
        <SelectValue placeholder="Unassigned" />
      </SelectTrigger>
      <SelectContent
        style={{
          backgroundColor: "var(--theme-input-bg)",
          borderColor: "var(--theme-elevation-150)",
          color: "var(--theme-text)",
        }}
      >
        <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
        {reviewerId && !admins?.some((admin) => admin.id === reviewerId) && (
          <SelectItem value={reviewerId} disabled>
            Unknown admin
          </SelectItem>
        )}
        {admins?.map((admin) => (
          <SelectItem key={admin.id} value={admin.id}>
            {admin.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

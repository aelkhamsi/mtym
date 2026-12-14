'use client'

import type { ReactNode } from "react"
import { cn, formatDate } from "@mdm/utils"

/* Summary line shown at the top of each candidate tab: the status (a
 * read-only badge, or statusControl when the tab's status can be changed)
 * followed by the record's key dates (dates without a value are skipped). */
const PanelHeader = ({
  status,
  statusClassName,
  statusControl,
  dates,
}:{
  status?: string,
  statusClassName?: string,
  statusControl?: ReactNode,
  dates: { label: string, value?: string }[],
}) => (
  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 text-sm">
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground">Status</span>
      {statusControl ?? (
        <span className={cn("rounded-xl bg-gray-300 text-black", statusClassName, "px-3 py-0.5")}>
          {status ? status.split('_').join(' ') : '—'}
        </span>
      )}
    </div>

    {dates
      .filter((date) => date.value)
      .map((date) => (
        <div key={date.label}>
          <span className="text-muted-foreground">{date.label}</span> {formatDate(date.value as string)}
        </div>
      ))
    }
  </div>
)

export default PanelHeader

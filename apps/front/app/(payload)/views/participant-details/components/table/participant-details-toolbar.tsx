"use client"

import { Cross2Icon } from "@radix-ui/react-icons"
import { Table } from "@tanstack/react-table"
import { Button } from "@mdm/ui"
import { ParticipantDetailsViewOptions } from "./participant-details-view-options"
import { getStatusClassname, statusOptions, Status } from "./participant-details-status"
import { TableFacetedFilter } from "@/app/(payload)/components/table-faceted-filter"
import type { AdminOption } from "./columns"
import { Input } from "@mdm/ui"
import { useState } from "react"
import { FileTextIcon } from "@radix-ui/react-icons"
import { exportExcel } from "@/app/(payload)/utils/export-excel"

export interface ParticipantDetailsToolbarProps<TData> {
  table: Table<TData>
  admins: AdminOption[]
  currentAdminId: string
}

export function ParticipantDetailsToolbar<TData>({
  table,
  admins,
  currentAdminId,
}: ParticipantDetailsToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0
  const [savedPageIndex, setSavedPageIndex] = useState<number | null>(null);
  const handleIdFilterChange = (value: string) => {
    const currentFilter = table.getColumn("userId")?.getFilterValue() as string | undefined;

    if (value !== "" && !currentFilter) {
      setSavedPageIndex(table.getState().pagination.pageIndex);
      table.setPageIndex(0);
    } else if (value === "" && currentFilter) {
      if (savedPageIndex !== null) {
        table.setPageIndex(savedPageIndex);
        setSavedPageIndex(null);
      }
    }

    table.getColumn("userId")?.setFilterValue(value);
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 items-center space-x-2">
        <Input
          placeholder="Filter by user id"
          value={(table.getColumn("userId")?.getFilterValue() as string) ?? ""}
          onChange={(event) => handleIdFilterChange(event.target.value)}
          className="w-[150px]"
        />
        {table.getColumn("status") && (
          <TableFacetedFilter
            column={table.getColumn("status")}
            title="Status"
            options={statusOptions}
            getOptionClassname={(value) => getStatusClassname(value as Status, 'sm')}
            onFilterChange={() => table.setPageIndex(0)}
          />
        )}
        {table.getColumn("reviewerId") && (
          <TableFacetedFilter
            column={table.getColumn("reviewerId")}
            title="Reviewer"
            options={[
              { value: "__unassigned__", label: "Unassigned" },
              ...admins.map((admin) => ({
                value: admin.id,
                label: admin.id === currentAdminId
                  ? `Assigned to me (${admin.label})`
                  : admin.label,
              })),
            ]}
            onFilterChange={() => table.setPageIndex(0)}
          />
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-8 px-2 lg:px-3"
          >
            Reset
            <Cross2Icon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex space-x-4">
        {/* excel export */}
        <Button
          variant="outline"
          size="sm"
          className="ml-auto hidden h-8 lg:flex"
          onClick={() => exportExcel('participant-details')}
        >
          <FileTextIcon className="mr-2 h-4 w-4" />
          Export Participant Details
        </Button>

        <ParticipantDetailsViewOptions table={table} />
      </div>
    </div>
  )
}

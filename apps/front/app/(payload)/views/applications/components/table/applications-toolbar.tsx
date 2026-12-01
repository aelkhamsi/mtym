"use client"

import { Cross2Icon } from "@radix-ui/react-icons"
import { Table } from "@tanstack/react-table"
import { Button } from "@mdm/ui"
import { ApplicationsViewOptions } from "./applications-view-options"
import { getStatusClassname, statusOptions, Status } from "./application-status"
import { TableFacetedFilter } from "@/app/(payload)/components/table-faceted-filter"
import { FileTextIcon } from "@radix-ui/react-icons"
import type { AdminOption } from "./columns"
import { Input } from "@mdm/ui"
import { useState } from "react"
import { PARENTAL_AUTH_STYLES, parentalAuthCheckOptions, ParentalAuthCheckValue } from "./parental-auth-decision"

export interface ApplicationsToolbarProps<TData> {
  table: Table<TData>
  admins: AdminOption[]
  currentAdminId: string
}

export function ApplicationsToolbar<TData>({
  table,
  admins,
  currentAdminId,
}: ApplicationsToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0
  /* Downloads one of the API's Excel exports (GET /excel/<resource>) */
  const exportExcel = async (resource: 'applications' | 'participant-details') => {
    fetch(
      `${process.env.NEXT_PUBLIC_API_ENDPOINT}/excel/${resource}`,
      {
        method: "GET",
        credentials: "include",
      }
    )
    .then(res => res.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const link = document?.createElement('a');
      link.href = url;
      link.setAttribute('download', `${resource}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    });
  }
  const [savedPageIndex, setSavedPageIndex] = useState<number | null>(null);
  const handleIdFilterChange = (value: string) => {
    const currentFilter = table.getColumn("id")?.getFilterValue() as string | undefined;

    if (value !== "" && !currentFilter) {
      setSavedPageIndex(table.getState().pagination.pageIndex);
      table.setPageIndex(0);
    } else if (value === "" && currentFilter) {
      if (savedPageIndex !== null) {
        table.setPageIndex(savedPageIndex);
        setSavedPageIndex(null);
      }
    }

    table.getColumn("id")?.setFilterValue(value);
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 items-center space-x-2">
        <Input
          placeholder="Filter by id"
          value={(table.getColumn("id")?.getFilterValue() as string) ?? ""}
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
        {table.getColumn("parentalAuhotizationCheck") && (
          <TableFacetedFilter
            column={table.getColumn("parentalAuhotizationCheck")}
            title="Parental Auth Check"
            options={parentalAuthCheckOptions}
            getOptionClassname={(value) => PARENTAL_AUTH_STYLES[value as ParentalAuthCheckValue]
            }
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
        {/* excel exports */}
        <Button
          variant="outline"
          size="sm"
          className="ml-auto hidden h-8 lg:flex"
          onClick={() => exportExcel('applications')}
        >
          <FileTextIcon className="mr-2 h-4 w-4" />
          Export Applications
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="hidden h-8 lg:flex"
          onClick={() => exportExcel('participant-details')}
        >
          <FileTextIcon className="mr-2 h-4 w-4" />
          Export Participant Details
        </Button>

        <ApplicationsViewOptions table={table} />
      </div>
    </div>
  )
}
"use client"

import dynamic from 'next/dynamic'
import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@mdm/ui";
import { 
  ColumnDef,
  ColumnFiltersState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { ParticipantDetailsPagination } from './participant-details-pagination';
import { ParticipantDetailsToolbarProps } from './participant-details-toolbar';
import type { AdminOption } from './columns';
import { usePersistedSorting } from '@/app/(payload)/hooks/usePersistedSorting';
import { useTablePreferences } from '@/app/(payload)/hooks/useTablePreferences';

const ParticipantDetailsToolbar = dynamic<ParticipantDetailsToolbarProps<any>>(
  () => import('./participant-details-toolbar').then(module =>   module.ParticipantDetailsToolbar),
  { ssr: false },
)

interface ParticipantDetailsTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  admins: AdminOption[]
  currentAdminId: string
}

export function ParticipantDetailsTable<TData, TValue>({
  columns,
  data,
  admins,
  currentAdminId,
}: ParticipantDetailsTableProps<TData, TValue>) {
  const [sorting, setSorting] = usePersistedSorting('participant-details-table-sorting')
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const table = useReactTable({
    data,
    columns,
    autoResetPageIndex: false,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
    },
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  useTablePreferences(table, {
    storageKey: 'participant-details-table',
    persistedFilterIds: ['status', 'reviewerId'],
  })

  return (
    <div className='space-y-4'>
      <ParticipantDetailsToolbar
        table={table}
        admins={admins}
        currentAdminId={currentAdminId}
      />
      
      <div className="rounded-md border ">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <ParticipantDetailsPagination table={table} />
    </div>
  )
}

"use client"

import { ParticipantDetailsTable } from "./components/table/participant-details-table";
import { getColumns, type AdminOption } from "./components/table/columns";
import { ParticipantDetailsRow } from "./components/table/columns";
import { useEffect, useMemo, useState } from "react";
import { participantDetailsAtom } from "@/app/store/admin/participantDetailsAtom";
import { useAtomValue } from "jotai";

export default function ParticipantDetailsClient({
  admins,
  currentAdminId,
}: {
  admins: AdminOption[]
  currentAdminId: string
}) {
  const participantDetails = useAtomValue(participantDetailsAtom);
  const [tableData, setTableData] = useState<ParticipantDetailsRow[]>([])
  const columns = useMemo(() => getColumns(admins), [admins])

  useEffect(() => {
    if (participantDetails) {
      const list = Array.isArray(participantDetails) ? participantDetails : []
      setTableData(
        list
          .map((entry: any) => ({
            id: entry?.id ?? null,
            userId: entry?.user?.id,
            firstName: entry?.user?.firstName,
            lastName: entry?.user?.lastName,
            email: entry?.user?.email,
            status: entry?.status,
            reviewerId: entry?.review?.reviewerId ?? null,
          }))
          .sort((a, b) => (a.userId ?? 0) - (b.userId ?? 0))
      )
    }
  }, [participantDetails])

  return (
    <div className="space-y-8">
      <div className='from-black to-stone-500 bg-clip-text text-4xl font-medium'>
        Participant Details
      </div>

      <ParticipantDetailsTable
        columns={columns}
        data={tableData}
        admins={admins}
        currentAdminId={currentAdminId}
      />
    </div>
  );
}

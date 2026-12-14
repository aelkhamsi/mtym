'use client'

import { useRouter } from "next/navigation"
import { ArrowLeft } from 'lucide-react';

const Header = ({
  application,
}:{
  application: any,
}) => {
  const router = useRouter()

  return (
    <>
      <div
        className='flex items-center font-semibold cursor-pointer'
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4 mr-1" /> Go Back
      </div>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            User #{application?.user?.id} - {application?.firstName} {application?.lastName}
          </h1>
          <div className="mt-1 text-sm text-muted-foreground">
            Application #{application?.id}
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          {/* "Send email" button hidden for now
          <div className="flex items-center gap-4">
            <EmailDialog application={application} />
          </div>
          */}
        </div>

      </div>
    </>
  )
}

export default Header

"use client"

import { Button } from '@mdm/ui'
import { useRouter } from 'next/navigation'

/* Opens the admin page of one participant (application, review, team and
 * participant details), which is keyed by user id. */
const UserDetailsButton = ({ userId }: { userId: number | string }) => {
  const router = useRouter()

  return (
    <Button disabled={!userId} onClick={() => router.push(`/admin/users/${userId}`)}>
      Show Details
    </Button>
  )
}

export default UserDetailsButton

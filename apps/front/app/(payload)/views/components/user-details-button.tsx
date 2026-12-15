"use client"

import { Button } from '@mdm/ui'
import { useRouter } from 'next/navigation'

const UserDetailsButton = ({
  userId,
  tab = 'application',
}: {
  userId: number | string,
  tab?: 'application' | 'participant-details',
}) => {
  const router = useRouter()

  return (
    <Button disabled={!userId} onClick={() => router.push(`/admin/users/${userId}?tab=${tab}&reviewTab=${tab}`)}>
      Show Details
    </Button>
  )
}

export default UserDetailsButton

import { cookies } from 'next/headers'

export const getAdminCookie = async () => {
  const token = (await cookies()).get('payload-token')?.value
  return token ? `payload-token=${token}` : ''
}

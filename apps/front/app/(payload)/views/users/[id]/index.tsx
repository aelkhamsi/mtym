import React from 'react'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import { AdminViewServerProps } from 'payload'
import UserDetailsClient from './index.client'
import { getApplicationByUserId } from '@/app/api/ApplicationApi'
import { getAdminCookie } from '@/app/(payload)/utils/admin-cookie'
import RootProvider from '@/app/(payload)/root-provider'

/* Admin page for one participant: their application and its review, their
 * team and their participant details. The URL holds the user id. */
export const UserDetailsView: React.FC<AdminViewServerProps> = async ({
  initPageResult, params, searchParams
}) => {
  if (!initPageResult.req.user) return <p>You must be logged in to access this page.</p>

  const cookie = await getAdminCookie()
  const userId = params?.segments?.[1] ?? 0
  const application = await (getApplicationByUserId(+userId, cookie) as Promise<any>)
    .catch(() => null)
  const loadError = application?.id
    ? undefined
    : application?.statusCode === 404
      ? `User #${userId} has no application`
      : `Could not load user #${userId}` +
        (application?.statusCode ? ` (HTTP ${application.statusCode}${application?.message ? `: ${application.message}` : ''})` : '')
  const usersCollection = await initPageResult.req.payload.find({
    collection: 'users',
    pagination: false,
    sort: 'firstName',
  })
  const admins = usersCollection.docs.map((admin) => ({
    id: String(admin.id),
    label: [admin.firstName, admin.lastName].filter(Boolean).join(' ') || 'Unnamed admin',
  }))

  return <DefaultTemplate
    visibleEntities={initPageResult.visibleEntities}
    i18n={initPageResult.req.i18n}
    payload={initPageResult.req.payload}
    locale={initPageResult.locale}
    params={params}
    permissions={initPageResult.permissions}
    user={initPageResult.req.user || undefined}
    searchParams={searchParams}
  >
    <Gutter className="mdm-view">
      <RootProvider applications={loadError ? [] : [application]}>
        <UserDetailsClient applicationId={application?.id} admins={admins} loadError={loadError} />
      </RootProvider>
    </Gutter>
  </DefaultTemplate>
}

export default UserDetailsView;

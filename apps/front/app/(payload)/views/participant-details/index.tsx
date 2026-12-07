import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter, SetStepNav, type StepNavItem } from '@payloadcms/ui'
import { AdminViewServerProps } from 'payload'
import ParticipantDetailsClient from './index.client'
import { getAdminCookie } from '@/app/(payload)/utils/admin-cookie'
import { getFinalistsParticipantDetails } from '@/app/api/ParticipantDetailsApi'
import RootProvider from '@/app/(payload)/root-provider'

export const ParticipantDetailsView = async ({
  initPageResult, params, searchParams
}: AdminViewServerProps) => {
  if (!initPageResult.req.user) return <p>You must be logged in to access this page.</p>

  const cookie = await getAdminCookie()
  const participantDetails = await (getFinalistsParticipantDetails(cookie) as Promise<any[]>)
  const usersCollection = await initPageResult.req.payload.find({
    collection: 'users',
    pagination: false,
    sort: 'firstName',
  })
  const admins = usersCollection.docs.map((admin) => ({
    id: String(admin.id),
    label: [admin.firstName, admin.lastName].filter(Boolean).join(' ') || 'Unnamed admin',
  }))
  const steps: StepNavItem[] = [
    {
      url: '/admin/participant-details',
      label: 'Participant Details',
    }
  ]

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
    <SetStepNav nav={steps} />
    <Gutter className="mdm-view">
      <RootProvider participantDetails={participantDetails}>
        <ParticipantDetailsClient
          admins={admins}
          currentAdminId={String(initPageResult.req.user.id)}
        />
      </RootProvider>
    </Gutter>
  </DefaultTemplate>
}

export default ParticipantDetailsView;

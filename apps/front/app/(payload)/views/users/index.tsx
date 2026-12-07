import React from 'react'
import { Gutter, SetStepNav, type StepNavItem } from '@payloadcms/ui'
import { AdminViewServerProps } from 'payload'
import { getAllUsers } from '@/app/api/UsersApi'
import { getAdminCookie } from '@/app/(payload)/utils/admin-cookie'
import { DefaultTemplate } from '@payloadcms/next/templates'
import UsersClient from './index.client'
import RootProvider from '../../root-provider'

export const UsersView: React.FC<AdminViewServerProps> = async ({
  initPageResult, params, searchParams
}) => {
  if (!initPageResult.req.user) return <p>You must be logged in to access this page.</p>

  const cookie = await getAdminCookie()
  const users = await (getAllUsers(cookie) as Promise<any[]>)
  const steps: StepNavItem[] = [
    {
      url: '/admin/users',
      label: 'Users',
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
      <RootProvider users={users}>
        <UsersClient />
      </RootProvider>
    </Gutter>
  </DefaultTemplate>
}

export default UsersView;
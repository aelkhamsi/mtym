"use client"

import type { ReactNode } from 'react'
import { useHydrateAtoms } from 'jotai/utils'
import { Provider } from 'jotai'
import { applicationsAtom } from '@/app/store/admin/applicationsAtom'
import { teamsAtom } from '@/app/store/admin/teamsAtom'
import { usersAtom } from '@/app/store/admin/usersAtom'
import { participantDetailsAtom } from '@/app/store/admin/participantDetailsAtom'

type ProviderProps = {
  applications?: any[],
  teams?: any[],
  users?: any[],
  participantDetails?: any[],
  children: ReactNode,
};

function HydrateAtoms({ applications, teams, users, participantDetails, children } : ProviderProps) {
  useHydrateAtoms([
    [applicationsAtom, applications],
    [teamsAtom, teams],
    [usersAtom, users],
    [participantDetailsAtom, participantDetails],
  ])
  return children;
}

export default function RootProvider({ applications, teams, users, participantDetails, children }: ProviderProps) {
  return (
    <Provider>
      <HydrateAtoms 
        applications={applications}
        teams={teams}
        users={users}
        participantDetails={participantDetails}
      >
        {children}
      </HydrateAtoms>
    </Provider>
  );
}
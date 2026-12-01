"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@mdm/utils"
import { buttonVariants } from "@mdm/ui"
import { useAtomValue } from "jotai"
import { teamAtom } from "@/app/store/teamAtom"
import { applicationAtom } from "@/app/store/applicationAtom"

const getSidebarNavItems = (teamStatus?: string, applicationStatus?: string) => ([
  {
    title: "Compte",
    href: "/profile/account",
  },
  {
    title: "Candidature",
    href: "/profile/application",
  },
  {
    title: "Équipe",
    href: "/profile/team",
  },
  ...(teamStatus === 'APPROVED' || teamStatus === 'FINALIST'
    ? [{title: "Tournoi régional", href: "/profile/regional-tournament"}]
    : []
  ),
  ...(teamStatus === 'FINALIST' && applicationStatus === 'FINALIST'
    ? [{title: "Tournoi national", href: "/profile/national-tournament"}]
    : []
  ),
])

export function SidebarNav({className, ...props}:{className?: string}) {
  const pathname = usePathname()
  const team = useAtomValue(teamAtom)
  const application = useAtomValue(applicationAtom)
  const teamStatus = team?.status
  const applicationStatus = application?.status?.status

  return (
    <nav
      className={cn(
        "flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-1",
        className
      )}
      {...props}
    >
      {getSidebarNavItems(teamStatus, applicationStatus)
        .map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              pathname === item.href
                ? "bg-muted hover:bg-muted"
                : "hover:bg-transparent hover:underline",
              "justify-between"
            )}
          >
            {item.title}
            {item.href === '/profile/application'}
          </Link>
        ))
      }
    </nav>
  )
}

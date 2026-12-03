"use client"

import { Badge, Button, Separator, StepProgress } from "@mdm/ui"
import { useAtomValue } from "jotai";
import { participantDetailsAtom } from "@/app/store/participantDetailsAtom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@mdm/ui";
import { formatDate } from "@mdm/utils";
import { useRouter } from "next/navigation";
import { applicationAtom } from "@/app/store/applicationAtom";
import { teamAtom } from "@/app/store/teamAtom";
import { steps } from "@/app/(frontend)/participant-details/form/steps";

const getBadgeClassname = (status: string) => {
  switch(status) {
    case 'DRAFTED':
      return 'bg-gray-300 text-black';
    case 'COMPLETE':
      return 'bg-[#006644] text-white';
  }
}


export default function NationalTournamentPage() {
  const router = useRouter()
  const participantDetails = useAtomValue(participantDetailsAtom)
  const application = useAtomValue(applicationAtom)
  const team = useAtomValue(teamAtom)
  const teamStatus = team?.status
  const applicationStatus = application?.status?.status

  if (applicationStatus !== 'FINALIST' || teamStatus !== 'FINALIST') {
    router.push('/profile/account')
    return
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-lg font-medium">Tournoi national</div>
        <p className="text-sm text-muted-foreground">
          C&apos;est ici que vous trouverez le formulaire participant à compléter.
        </p>
      </div>

      <Separator className="h-1" />

      <Card>
        <CardHeader>
          <CardTitle> Informations pratiques pour votre participation </CardTitle>
          <CardDescription> Pour compléter votre candidature, nous avons besoin d&apos;informations complémentaires. </CardDescription>
        </CardHeader>

        <CardContent>
          {participantDetails && 
            <>
              <div className="text-sm"><span className="font-bold">Date de soumission</span>: {formatDate(participantDetails?.createdAt)}</div>
              <div className="text-sm"><span className="font-bold">Date de sauvegarde</span>: {formatDate(participantDetails?.updatedAt)}</div>
              <div className="text-sm"><span className="font-bold">Status</span>: <Badge className={`px-4 ${getBadgeClassname(participantDetails?.status)}`}>{participantDetails?.status}</Badge></div>
              <StepProgress
                className="mt-4 max-w-md"
                label="Étapes complétées"
                value={participantDetails?.status === 'COMPLETE' ? steps.length : (participantDetails?.completedSteps ?? 0)}
                max={steps.length}
                indicatorClassName={participantDetails?.status === 'COMPLETE' ? 'bg-[#006644]' : undefined}
              />
            </>
          }
        </CardContent>

        <CardFooter>
          <Button
            onClick={() => router.push('/participant-details')}
          >
            Remplir le Formulaire Participant
          </Button>
        </CardFooter> 
      </Card>
    </div>
  )
}

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@mdm/ui";
import { Badge, Button, StepProgress } from "@mdm/ui"
import { useAtomValue } from "jotai";
import { participantDetailsAtom } from "@/app/store/participantDetailsAtom";
import { formatDate } from "@mdm/utils";
import { useRouter } from "next/navigation";
import { steps } from "@/app/(frontend)/participant-details/form/steps";

const getBadgeClassname = (status: string) => {
  switch(status) {
    case 'DRAFTED':
      return 'bg-gray-300 text-black';
    case 'COMPLETE':
      return 'bg-[#006644] text-white';
  }
}

const BUTTON_LABELS: Record<string, string> = {
  DRAFTED: 'Reprendre le formulaire',
  COMPLETE: 'Modifier mes réponses',
}

const getButtonWording = (status: string) =>
  BUTTON_LABELS[status] ?? 'Remplir le formulaire'

const ParticipantDetailsSection = () => {
  const router = useRouter()
  const participantDetails = useAtomValue(participantDetailsAtom)

  return (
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
          {getButtonWording(participantDetails?.status)}
        </Button>
      </CardFooter> 
    </Card>
  )
}

export default ParticipantDetailsSection
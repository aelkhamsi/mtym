import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@mdm/ui";
import { useAtom } from 'jotai';
import { participantDetailsAtom } from "@/app/store/admin/participantDetailsAtom";
import { toast } from "@mdm/ui";
import { putParticipantDetailsStatus } from "@/app/api/ParticipantDetailsApi";

export type Status =
  | 'NOT_STARTED'
  | 'DRAFTED'
  | 'COMPLETE'
  | 'INFO_NEEDED'
  | 'UPDATED'
  | 'VALIDATED'
  | 'CONV_SENT'

export const getStatusClassname = (status: Status, size: 'sm' | 'md') => {
  const baseClassname = `rounded-xl text-center ${size === 'md' ? 'px-4 py-1 w-[8rem]' : 'px-2'}`
  let colorClassname;

  switch(status) {
    case 'NOT_STARTED':
      colorClassname = 'bg-gray-300 text-black';
      break;
    case 'DRAFTED':
      colorClassname = 'bg-[#FFE380] text-black';
      break;
    case 'COMPLETE':
      colorClassname = 'bg-[#41D997] text-black';
      break;
    case 'INFO_NEEDED':
      colorClassname = 'bg-[#EFFF99] text-black';
      break;
    case 'UPDATED':
      colorClassname = 'bg-[#DBABFF] text-black';
      break;
    case 'VALIDATED':
      colorClassname = 'bg-[#006644] text-white';
      break;
    case 'CONV_SENT':
      colorClassname = 'bg-[#0052CC] text-white';
      break;
  }

  return `${baseClassname} ${colorClassname}`;
}

export const statusOptions = [
  { value: "NOT_STARTED", label: "NOT STARTED"},
  { value: "DRAFTED", label: "DRAFTED"},
  { value: "COMPLETE", label: "COMPLETE"},
  { value: "INFO_NEEDED", label: "INFO NEEDED"},
  { value: "UPDATED", label: "UPDATED"},
  { value: "VALIDATED", label: "VALIDATED"},
  { value: "CONV_SENT", label: "CONV SENT"},
]

const StatusCard = ({
  value,
}:{
  value: Status,
}) => {
  return (
    <div className={getStatusClassname(value, 'md')}>
      {value.split('_').join(' ')}
    </div>
  )
}

/* NOT_STARTED means there is no participant details record yet: nothing to
 * update, so the status is only displayed.
 * By default a saved status is written to participantDetailsAtom (the
 * participant details table); pages holding the record elsewhere pass
 * onStatusChange to update their own copy instead. */
const ParticipantDetailsStatus = ({
  participantDetailsId,
  status,
  onStatusChange,
}:{
  participantDetailsId: number | null,
  status: Status,
  onStatusChange?: (status: Exclude<Status, 'NOT_STARTED'>) => void,
}) => {
  const [participantDetails, setParticipantDetails] = useAtom(participantDetailsAtom);
  const handleStatusChange = async (value: Exclude<Status, 'NOT_STARTED'>) => {
    if (!participantDetailsId) return
    const response = await putParticipantDetailsStatus(participantDetailsId, value) as any;

    if (response?.statusCode === 200) {
      if (onStatusChange) {
        onStatusChange(value)
      } else {
        setParticipantDetails(
          participantDetails.map((entry: any) => {
            if (entry?.id === participantDetailsId) {
              return {...entry, status: value}
            }
            return entry;
          }),
        )
      }

      toast({
        title: 'Status update',
        description: 'The status is updated with success',
      })
    } else {
      toast({
        title: 'Status update failed',
        description: 'The status update have failed. Please try later.',
        variant: 'destructive',
      })
    }
  }

  if (!participantDetailsId || status === 'NOT_STARTED') {
    return <StatusCard value='NOT_STARTED' />
  }

  return (
    <div>
      <Select value={status} onValueChange={handleStatusChange}>
        <SelectTrigger className="w-[11rem]">
          <SelectValue placeholder="Select a status" />
        </SelectTrigger>
        <SelectContent
          style={{
            backgroundColor: "var(--theme-input-bg)",
            borderColor: "var(--theme-elevation-150)",
            color: "var(--theme-text)",
          }}
        >
          <SelectItem value="DRAFTED"><StatusCard value='DRAFTED' /></SelectItem>
          <SelectItem value="COMPLETE"><StatusCard value='COMPLETE' /></SelectItem>
          <SelectItem value="INFO_NEEDED"><StatusCard value='INFO_NEEDED' /></SelectItem>
          <SelectItem value="UPDATED"><StatusCard value='UPDATED' /></SelectItem>
          <SelectItem value="VALIDATED"><StatusCard value='VALIDATED' /></SelectItem>
          <SelectItem value="CONV_SENT"><StatusCard value='CONV_SENT' /></SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

export default ParticipantDetailsStatus

import { IsIn } from 'class-validator';
import { ParticipantDetailsStatus } from '../entities/participant-details.entity';

/* NOT_STARTED is not settable: it means there is no participant details record */
export class UpdateParticipantDetailsStatusDto {
  @IsIn([ParticipantDetailsStatus.DRAFTED, ParticipantDetailsStatus.COMPLETE])
  status: ParticipantDetailsStatus;
}

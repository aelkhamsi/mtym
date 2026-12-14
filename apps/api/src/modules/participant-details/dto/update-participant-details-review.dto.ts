import { IsEnum, IsOptional, IsString } from 'class-validator';
import {
  DocumentCheck,
  LastDayExit,
  YesNo,
} from '../entities/participant-details-review.entity';

/* Every field is optional (a partial update) and nullable (null clears it) */
export class UpdateParticipantDetailsReviewDto {
  @IsOptional()
  @IsString()
  reviewerId?: string | null;

  @IsOptional()
  @IsEnum(DocumentCheck)
  photoCheck?: DocumentCheck | null;

  @IsOptional()
  @IsEnum(DocumentCheck)
  identityDocumentCheck?: DocumentCheck | null;

  @IsOptional()
  @IsEnum(DocumentCheck)
  codeOfConductCheck?: DocumentCheck | null;

  @IsOptional()
  @IsEnum(DocumentCheck)
  parentalAuthorizationLegalizationCheck?: DocumentCheck | null;

  @IsOptional()
  @IsEnum(YesNo)
  departureShuttle?: YesNo | null;

  @IsOptional()
  @IsEnum(LastDayExit)
  lastDayExit?: LastDayExit | null;

  @IsOptional()
  @IsString()
  proxyFullName?: string | null;

  @IsOptional()
  @IsString()
  proxyIdentityNumber?: string | null;

  @IsOptional()
  @IsString()
  proxyPhoneNumber?: string | null;

  @IsOptional()
  @IsString()
  emergencyContactFullName?: string | null;

  @IsOptional()
  @IsString()
  emergencyContactPhoneNumber?: string | null;

  @IsOptional()
  @IsString()
  medicalNotes?: string | null;
}

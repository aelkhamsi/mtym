import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateParticipantDetailsDto {
  /* Step 1: Medical information */
  @IsString()
  @IsOptional()
  gender: string;

  @IsString()
  @IsOptional()
  guardianFullName: string;

  @IsString()
  @IsOptional()
  guardianPhoneNumber: string;

  @IsString()
  @IsOptional()
  secondContactFullName: string;

  @IsString()
  @IsOptional()
  secondContactPhoneNumber: string;

  @IsString()
  @IsOptional()
  foodAllergy: string;

  @IsString()
  @IsOptional()
  nonFoodAllergy: string;

  @IsString()
  @IsOptional()
  isOnMedication: string;

  @IsString()
  @IsOptional()
  medication: string;

  @IsString()
  @IsOptional()
  hasIllnessOrDisability: string;

  @IsString()
  @IsOptional()
  illnessOrDisabilityDetails: string;

  @IsString()
  @IsOptional()
  hasBeenHospitalized: string;

  @IsString()
  @IsOptional()
  specialAccommodations: string;

  @IsString()
  @IsOptional()
  specialAccommodationsDetails: string;

  /* Step 2: Logistics */
  @IsString()
  @IsOptional()
  needDepartureShuttle: string;

  @IsString()
  @IsOptional()
  estimatedArrivalTime: string;

  @IsString()
  @IsOptional()
  needArrivalShuttle: string;

  @IsString()
  @IsOptional()
  roommatePreference: string;

  /* Step 3: Activities */
  @IsString()
  @IsOptional()
  haveTalent: string;

  @IsString()
  @IsOptional()
  talentDescription: string;

  @IsString()
  @IsOptional()
  workshops: string;

  /* Step 4: Uploads (S3 keys, set once the files are uploaded) */
  @IsString()
  @IsOptional()
  filePhotoUrl: string;

  @IsString()
  @IsOptional()
  fileIdentityDocumentUrl: string;

  @IsString()
  @IsOptional()
  fileCodeOfConductUrl: string;

  @IsString()
  @IsOptional()
  fileParentalAuthorizationUrl: string;

  @IsInt()
  @Min(0)
  @Max(5)
  @IsOptional()
  completedSteps: number;
}

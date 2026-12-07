import { IsOptional, IsString } from 'class-validator';

export class UpdateParticipantDetailsReviewDto {
  @IsOptional()
  @IsString()
  reviewerId: string | null;
}

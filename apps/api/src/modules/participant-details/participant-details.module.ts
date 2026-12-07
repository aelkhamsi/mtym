import { Module } from '@nestjs/common';
import { ParticipantDetailsService } from './participant-details.service';
import { ParticipantDetailsController } from './participant-details.controller';
import { UserModule } from 'src/modules/user/user.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ParticipantDetails } from './entities/participant-details.entity';
import { ParticipantDetailsReview } from './entities/participant-details-review.entity';
import { ParticipantDetailsReviewService } from './participant-details-review.service';
import { ParticipantDetailsReviewController } from './participant-details-review.controller';

@Module({
  imports: [
    UserModule,
    TypeOrmModule.forFeature([ParticipantDetails, ParticipantDetailsReview]),
  ],
  controllers: [ParticipantDetailsReviewController, ParticipantDetailsController],
  providers: [ParticipantDetailsService, ParticipantDetailsReviewService],
  exports: [ParticipantDetailsService]
})
export class ParticipantDetailsModule {}

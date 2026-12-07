import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ParticipantDetails } from './entities/participant-details.entity';
import { ParticipantDetailsReview } from './entities/participant-details-review.entity';
import { UpdateParticipantDetailsReviewDto } from './dto/update-participant-details-review.dto';

@Injectable()
export class ParticipantDetailsReviewService {
  constructor(
    @InjectRepository(ParticipantDetailsReview)
    private readonly participantDetailsReviewRepository: Repository<ParticipantDetailsReview>,
    @InjectRepository(ParticipantDetails)
    private readonly participantDetailsRepository: Repository<ParticipantDetails>,
  ) {}

  findOneByParticipantDetailsId(participantDetailsId: number) {
    return this.participantDetailsReviewRepository.findOne({
      where: { participantDetails: { id: participantDetailsId } },
    });
  }

  async update(
    participantDetailsId: number,
    updateParticipantDetailsReviewDto: UpdateParticipantDetailsReviewDto,
  ) {
    let review = await this.findOneByParticipantDetailsId(participantDetailsId);
    if (!review) {
      const participantDetails = await this.participantDetailsRepository.findOneBy({ id: participantDetailsId });
      if (!participantDetails) {
        throw new NotFoundException('Participant details do not exist');
      }
      review = this.participantDetailsReviewRepository.create({ participantDetails });
    }

    Object.assign(review, updateParticipantDetailsReviewDto);
    const { participantDetails, ...saved } = await this.participantDetailsReviewRepository.save(review);
    return saved;
  }
}

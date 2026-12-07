import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from 'src/modules/auth/guards/admin.guard';
import { ParticipantDetailsReviewService } from './participant-details-review.service';
import { UpdateParticipantDetailsReviewDto } from './dto/update-participant-details-review.dto';

@UseGuards(AdminGuard)
@Controller('mtym-api/participant-details/review')
export class ParticipantDetailsReviewController {
  constructor(
    private readonly participantDetailsReviewService: ParticipantDetailsReviewService,
  ) {}

  @Get(':participantDetailsId')
  async findOne(@Param('participantDetailsId', ParseIntPipe) participantDetailsId: number) {
    const review = await this.participantDetailsReviewService.findOneByParticipantDetailsId(participantDetailsId);
    if (!review) {
      throw new NotFoundException('Participant details review does not exist');
    }

    return review;
  }

  @Put(':participantDetailsId')
  update(
    @Param('participantDetailsId', ParseIntPipe) participantDetailsId: number,
    @Body() updateParticipantDetailsReviewDto: UpdateParticipantDetailsReviewDto,
  ) {
    return this.participantDetailsReviewService.update(participantDetailsId, updateParticipantDetailsReviewDto);
  }
}

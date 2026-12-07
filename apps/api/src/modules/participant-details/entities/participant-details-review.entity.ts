import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ParticipantDetails } from './participant-details.entity';

/* Admin review of a participant's details. Created on the first update (see
 * ParticipantDetailsReviewService.update). Only the assigned reviewer for now:
 * the review fields will be added once the reviewed data is decided. */
@Entity({ name: 'participant_details_reviews' })
export class ParticipantDetailsReview {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => ParticipantDetails, (participantDetails) => participantDetails.review, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  participantDetails: ParticipantDetails;

  // Payload admin id
  @Column({ type: 'varchar', nullable: true })
  reviewerId: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

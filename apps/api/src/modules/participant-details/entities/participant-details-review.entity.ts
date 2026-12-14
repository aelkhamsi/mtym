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

export enum DocumentCheck {
  VALID = 'VALID',
  NOT_VALID = 'NOT_VALID',
}

export enum YesNo {
  YES = 'YES',
  NO = 'NO',
}

/* How the participant leaves on the last day, as stated in the parental
 * authorization */
export enum LastDayExit {
  SHUTTLE = 'SHUTTLE',
  LEAVES_ALONE = 'LEAVES_ALONE',
  PARENT_PICKUP = 'PARENT_PICKUP',
  PROXY = 'PROXY',
}

/* Admin review of a participant's details: checks of the uploaded documents,
 * and what the reviewer reads in the parental authorization. Created on the
 * first update (see ParticipantDetailsReviewService.update). Every field is
 * nullable: null means not reviewed yet. */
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

  /* Documents */

  @Column({ type: 'enum', enum: DocumentCheck, enumName: 'participant_details_document_check', nullable: true })
  photoCheck: DocumentCheck | null;

  // CIN
  @Column({ type: 'enum', enum: DocumentCheck, enumName: 'participant_details_document_check', nullable: true })
  identityDocumentCheck: DocumentCheck | null;

  @Column({ type: 'enum', enum: DocumentCheck, enumName: 'participant_details_document_check', nullable: true })
  codeOfConductCheck: DocumentCheck | null;

  /* Parental authorization */

  @Column({ type: 'enum', enum: DocumentCheck, enumName: 'participant_details_document_check', nullable: true })
  parentalAuthorizationLegalizationCheck: DocumentCheck | null;

  // Navette aller
  @Column({ type: 'enum', enum: YesNo, enumName: 'participant_details_yes_no', nullable: true })
  departureShuttle: YesNo | null;

  @Column({ type: 'enum', enum: LastDayExit, nullable: true })
  lastDayExit: LastDayExit | null;

  // Person picking the participant up, when lastDayExit is PROXY
  @Column({ type: 'varchar', nullable: true })
  proxyFullName: string | null;

  @Column({ type: 'varchar', nullable: true })
  proxyIdentityNumber: string | null;

  @Column({ type: 'varchar', nullable: true })
  proxyPhoneNumber: string | null;

  @Column({ type: 'varchar', nullable: true })
  emergencyContactFullName: string | null;

  @Column({ type: 'varchar', nullable: true })
  emergencyContactPhoneNumber: string | null;

  @Column({ type: 'text', nullable: true })
  medicalNotes: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

import { User } from 'src/modules/user/entities/user.entity';
import { ParticipantDetailsReview } from './participant-details-review.entity';
import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'

export enum ParticipantDetailsStatus {
  NOT_STARTED = 'NOT_STARTED',
  DRAFTED = 'DRAFTED',
  COMPLETE = 'COMPLETE',
  INFO_NEEDED = 'INFO_NEEDED',
  UPDATED = 'UPDATED',
  VALIDATED = 'VALIDATED',
  CONV_SENT = 'CONV_SENT',
}

@Entity({ name: 'participant-details' })
export class ParticipantDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => User, (user) => user.participantDetails)
  @JoinColumn()
  user: User;

  @OneToOne(() => ParticipantDetailsReview, (review) => review.participantDetails)
  review: ParticipantDetailsReview;

  @Column({ default: ParticipantDetailsStatus.DRAFTED })
  status: ParticipantDetailsStatus;

  @Column({ type: 'int', default: 0 })
  completedSteps: number;

  /* FORM FIELDS */

  /* Step 1: Medical information */
  @Column({ type: 'varchar', default: '' })
  gender: string;

  // Guardian & second emergency contact
  @Column({ type: 'varchar', default: '' })
  guardianFullName: string;

  @Column({ type: 'varchar', default: '' })
  guardianPhoneNumber: string;

  @Column({ type: 'varchar', default: '' })
  secondContactFullName: string;

  @Column({ type: 'varchar', default: '' })
  secondContactPhoneNumber: string;

  // Allergies (JSON arrays: known option values + free-text "other" entries)
  @Column({ type: 'varchar', default: '[]' })
  foodAllergy: string;

  @Column({ type: 'varchar', default: '[]' })
  nonFoodAllergy: string;

  // Medical treatment
  @Column({ type: 'varchar', default: '' })
  isOnMedication: string;

  @Column({ type: 'text', nullable: true })
  medication: string;

  // Chronic illness or disability
  @Column({ type: 'varchar', default: '' })
  hasIllnessOrDisability: string;

  @Column({ type: 'text', nullable: true })
  illnessOrDisabilityDetails: string;

  @Column({ type: 'varchar', default: '' })
  hasBeenHospitalized: string;

  // Specific needs ('yes' | 'no') and the accommodations requested
  @Column({ type: 'text', nullable: true })
  specialAccommodations: string;

  @Column({ type: 'text', nullable: true })
  specialAccommodationsDetails: string;

  /* Step 2: Logistics */

  // '10h' | '12h30' | 'no' (see departureShuttleOptions in @mdm/shared)
  @Column({ type: 'varchar', default: '' })
  needDepartureShuttle: string;

  // 'HH:mm', only when no outbound shuttle is needed
  @Column({ type: 'varchar', default: '' })
  estimatedArrivalTime: string;

  // Return shuttle ('yes' | 'no')
  @Column({ type: 'varchar', default: '' })
  needArrivalShuttle: string;

  @Column({ type: 'varchar', default: '' })
  roommatePreference: string;

  /* Step 3: Activities & Workshops */
  @Column({ type: 'varchar', default: '' })
  haveTalent: string;

  @Column({ type: 'text', nullable: true })
  talentDescription: string;

  @Column({ type: 'varchar', default: '[]' })
  workshops: string;

  /* Uploads */

  @Column({ type: 'varchar', nullable: true })
  filePhotoUrl: string;

  @Column({ type: 'varchar', nullable: true })
  fileIdentityDocumentUrl: string;

  @Column({ type: 'varchar', nullable: true })
  fileCodeOfConductUrl: string;

  @Column({ type: 'varchar', nullable: true })
  fileParentalAuthorizationUrl: string;

  /* LEGACY FIELDS
   * Asked by the previous edition's form and no longer collected. Kept so the
   * answers already stored are not lost; nothing writes them anymore. */

  @Column({ type: 'text', nullable: true })
  allergyPrecaution: string

  @Column({ type: 'varchar', default: '[]' })
  illnessOrDisability: string;

  @Column({ type: 'varchar', default: '' })
  needAssistance: string;

  @Column({ type: 'text', nullable: true })
  hospitalizationReasons: string;

  @Column({ type: 'varchar', default: '' })
  haveRoommatePreference: string;

  @Column({ type: 'varchar', default: '' })
  firstRoommateId: string;

  @Column({ type: 'varchar', default: '' })
  secondRoommateId: string;

  @Column({ type: 'varchar', default: '' })
  departureCity: string;

  @Column({ type: 'varchar', default: '' })
  arrivalCity: string;

  @Column({ type: 'varchar', default: '' })
  cityOfResidence: string;

  /* createAt & updatedAt */
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

}

import { User } from 'src/modules/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { TeamReport } from './team-report.entity';
import { TeamReview } from './team-review.entity';

export enum TeamStatus {
  APPROVED = 'APPROVED',
  NEW = 'NEW',
  DECLINED = 'DECLINED',
  INCOMPLETE = 'INCOMPLETE',
  FINALIST = 'FINALIST',
}

export enum QualifCenter {
  CASABLANCA = 'casablanca',
  RABAT = 'rabat',
  MARTIL = 'martil',
  BENGUERIR = 'benguerir',
  AGADIR = 'agadir',
  FEZ = 'fez',
  OUJDA = 'oujda',
  ONLINE = 'online',
}

@Entity({ name: 'teams' })
export class Team {
  constructor(partial: Partial<Team>) {
    Object.assign(this, partial);
  }

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', default: '' })
  name: string;

  @Column({ type: 'varchar', default: '' })
  slogan: string;

  @Column({ type: 'varchar', default: '' })
  quadrigram: string;

  @Column({ type: 'enum', enum: TeamStatus, default: TeamStatus.NEW })
  status: TeamStatus;

  @OneToOne(
    () => TeamReview,
    (teamReview) => teamReview.team,
  )
  review: TeamReview;

  @ManyToOne(() => User)
  @JoinColumn()
  leader: User;

  @OneToMany(() => User, (user) => user.team)
  @JoinColumn()
  users: User[];

  @OneToMany(() => TeamReport, (report) => report.team)
  reports: TeamReport[];

  @Column({ type: 'int', array: true, nullable: true })
  finalReportRanking: number[] | null;

  @Column({ type: 'enum', enum: QualifCenter, nullable: true })
  qualifCenter: QualifCenter;

  /* createAt & updatedAt */
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

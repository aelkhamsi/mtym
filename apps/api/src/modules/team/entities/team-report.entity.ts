import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Team } from './team.entity';

export enum TeamReportType {
  INTERMEDIATE = 'INTERMEDIATE',
  FINAL = 'FINAL',
  PRESENTATION = 'PRESENTATION',
  NATIONAL_FINAL = 'NATIONAL_FINAL',
  NATIONAL_SYNTHESIS = 'NATIONAL_SYNTHESIS',
  NATIONAL_PRESENTATION = 'NATIONAL_PRESENTATION',
}

export const nationalReportTypes = {
  'final-work': { type: TeamReportType.NATIONAL_FINAL, slots: 4, slotName: 'problem' },
  'synthesis-notes': { type: TeamReportType.NATIONAL_SYNTHESIS, slots: 2, slotName: 'day' },
  'presentations': { type: TeamReportType.NATIONAL_PRESENTATION, slots: 2, slotName: 'day' },
} as const;

export type NationalReportKind = keyof typeof nationalReportTypes;

const nationalReportByType = Object.values(nationalReportTypes).reduce(
  (acc, config) => ({ ...acc, [config.type]: config }),
  {} as Record<string, (typeof nationalReportTypes)[NationalReportKind]>,
);

export const getNationalReportConfig = (reportType: TeamReportType) =>
  nationalReportByType[reportType];

@Entity({ name: 'team_reports' })
@Unique('UQ_team_reports_team_type_problem', [
  'team',
  'reportType',
  'problemNumber',
])
export class TeamReport {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Team, (team) => team.reports, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  team: Team;

  @Column({ type: 'enum', enum: TeamReportType })
  reportType: TeamReportType;

  @Column({ type: 'int' })
  problemNumber: number;

  @Column({ type: 'varchar' })
  fileUrl: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

import { Command, CommandRunner, Option } from 'nest-commander';
import { DataSource, In } from 'typeorm';
import { Application } from '../entities/application.entity';
import { ApplicationStatus } from '../entities/application-status.entity';
import { Team, TeamStatus } from 'src/modules/team/entities/team.entity';
import { finalists } from './finalists.data';

/**
 * Marks the national tournament finalists (finalists.data.ts): their
 * application status and their team status become FINALIST.
 *
 * Dry run by default: it only prints what it would change. Pass --apply to
 * write. Nothing is written unless every row checks out (application exists,
 * its user's email matches the export, the user is in the expected team), and
 * all updates run in a single transaction. Safe to re-run (idempotent).
 *
 *   dev:  pnpm command:dev set-finalists [--apply]
 *   prod: pnpm command set-finalists [--apply]   (after `pnpm build`)
 */
@Command({
  name: 'set-finalists',
  description: 'Set application and team status to FINALIST for the national tournament finalists',
})
export class SetFinalistsCommand extends CommandRunner {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  @Option({ flags: '--apply', description: 'Write the changes (default: dry run)' })
  parseApply(): boolean {
    return true;
  }

  async run(_inputs: string[], options: { apply?: boolean }): Promise<void> {
    const apply = !!options?.apply;
    const applicationIds = finalists.map((f) => f.applicationId);
    const teamIds = [...new Set(finalists.map((f) => f.teamId))];

    console.log(`${apply ? 'APPLY' : 'DRY RUN'}: ${finalists.length} participants, ${teamIds.length} teams\n`);

    // Duplicate rows would hide a copy/paste mistake in the data file
    const duplicates = applicationIds.filter((id, i) => applicationIds.indexOf(id) !== i);
    if (duplicates.length) {
      console.error(`Duplicate application ids in finalists.data.ts: ${duplicates.join(', ')}`);
      process.exitCode = 1;
      return;
    }

    const applications = await this.dataSource
      .getRepository(Application)
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.status', 'status')
      .leftJoinAndSelect('application.user', 'user')
      .leftJoinAndSelect('user.team', 'team')
      .where('application.id IN (:...ids)', { ids: applicationIds })
      .getMany();
    const byId = new Map(applications.map((a) => [a.id, a]));

    const teams = await this.dataSource.getRepository(Team).find({
      where: { id: In(teamIds) },
      relations: { users: { application: { status: true } } },
    });
    const teamById = new Map(teams.map((t) => [t.id, t]));

    // 1. Check every row before writing anything
    const errors: string[] = [];
    for (const row of finalists) {
      const application = byId.get(row.applicationId);
      const label = `application #${row.applicationId} (${row.email})`;
      if (!application) {
        errors.push(`${label}: application not found`);
        continue;
      }
      if (!application.status) errors.push(`${label}: application has no status row`);
      const email = application.user?.email?.trim().toLowerCase();
      if (email !== row.email.trim().toLowerCase()) {
        errors.push(`${label}: user email in DB is "${application.user?.email ?? 'no user'}"`);
      }
      if (application.user?.team?.id !== row.teamId) {
        errors.push(`${label}: expected team #${row.teamId}, user is in team #${application.user?.team?.id ?? 'none'}`);
      }
    }
    for (const teamId of teamIds) {
      if (!teamById.has(teamId)) errors.push(`team #${teamId}: not found`);
    }

    if (errors.length) {
      console.error(`${errors.length} problem(s) found, nothing was changed:\n- ${errors.join('\n- ')}`);
      process.exitCode = 1;
      return;
    }

    // 2. Plan
    const statusesToUpdate = applications.filter((a) => a.status.status !== 'FINALIST');
    const teamsToUpdate = teams.filter((t) => t.status !== TeamStatus.FINALIST);

    const countBy = (values: string[]) =>
      Object.entries(values.reduce((acc, v) => ({ ...acc, [v]: (acc[v] ?? 0) + 1 }), {} as Record<string, number>))
        .map(([value, count]) => `${value}: ${count}`)
        .join(', ') || '-';

    console.log(`Applications -> FINALIST: ${statusesToUpdate.length} (already FINALIST: ${applications.length - statusesToUpdate.length})`);
    console.log(`  current statuses: ${countBy(statusesToUpdate.map((a) => a.status.status))}`);
    console.log(`Teams -> FINALIST: ${teamsToUpdate.length} (already FINALIST: ${teams.length - teamsToUpdate.length})`);
    console.log(`  current statuses: ${countBy(teamsToUpdate.map((t) => t.status))}`);

    // Team members missing from the list keep their current status: flag them
    const listed = new Set(applicationIds);
    const unlisted = teams.flatMap((team) =>
      (team.users ?? [])
        .filter((user) => !listed.has(user.application?.id))
        .map((user) => `team #${team.id} ${team.quadrigram}: user #${user.id} ${user.firstName} ${user.lastName} (${user.application?.status?.status ?? 'no application'})`),
    );
    if (unlisted.length) {
      console.warn(`\nWarning: ${unlisted.length} member(s) of these teams are not in the list and will NOT be changed:\n- ${unlisted.join('\n- ')}`);
    }

    if (!apply) {
      console.log('\nDry run: nothing was changed. Re-run with --apply to write.');
      return;
    }

    // 3. Write, all or nothing
    await this.dataSource.transaction(async (manager) => {
      if (statusesToUpdate.length) {
        await manager.update(
          ApplicationStatus,
          { id: In(statusesToUpdate.map((a) => a.status.id)) },
          { status: 'FINALIST' },
        );
      }
      if (teamsToUpdate.length) {
        await manager.update(
          Team,
          { id: In(teamsToUpdate.map((t) => t.id)) },
          { status: TeamStatus.FINALIST },
        );
      }
    });

    console.log(`\nDone: ${statusesToUpdate.length} application(s) and ${teamsToUpdate.length} team(s) set to FINALIST.`);
  }
}

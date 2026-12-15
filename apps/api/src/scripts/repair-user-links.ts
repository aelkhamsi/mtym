/**
 * Repairs the user <-> application and user <-> participant-details links, and removes
 * the "ghost" rows that broken links leave behind.
 *
 * Why this exists:
 * Both sides of these one-to-one relations declare @JoinColumn, so each link is stored twice:
 *   users."applicationId"        and applications."userId"
 *   users."participantDetailsId" and "participant-details"."userId"
 * The create endpoints write a new row in several non-transactional steps:
 *   1. INSERT the row (its "userId" is still NULL)
 *   2. point users.<x>Id at it
 *   3. set the row's "userId"
 * When two creates for the same user overlap (double click, Save and Submit at the same time,
 * a retry on a flaky mobile connection), step 3 of the second one fails on the unique "userId"
 * constraint (e.g. REL_79fdf313dbf97865fc0ac90b46). That leaves:
 *   - users.<x>Id pointing at the new row, whose "userId" stays NULL. This is the row the
 *     participant sees and edits, and the row the admin finalists list uses.
 *   - the other row still holding "userId". Admin lists that join through "userId"
 *     (e.g. the applications table) show this one.
 *   - rows that nothing points at ("ghosts").
 *
 * Note that the request that "lost" the race is often the one whose row users.<x>Id points at,
 * while the one that "won" went on to upload files and set the status on the other row. So
 * neither side is reliably the real one.
 *
 * What it does:
 *   1. Aborts if a user points at a row owned by another user (needs a human).
 *   2. Users with no users.<x>Id but a row with their "userId": point users.<x>Id at that row.
 *   3. Users split across two rows: keep the row with the most recent activity (the row's,
 *      its status's or its review's updatedAt), and point both links at it. If only the
 *      dropped row was reviewed, its review moves to the kept row. If both rows were
 *      reviewed, the user is left untouched and printed so you can merge by hand.
 *   4. Set "userId" on rows that a user points at where it is NULL.
 *   5. Delete rows that nothing points at, except those with a reviewer (printed for a
 *      manual check). Applications take their status row along; reviews cascade.
 *
 * Usage (from apps/api, take a pg_dump first):
 *   npm run script --file=repair-user-links            # dry run: report only, writes nothing
 *   APPLY=1 npm run script --file=repair-user-links    # apply, in a single transaction
 * Idempotent: a second run has nothing to fix (it only re-lists the rows it chose to keep).
 */
import 'reflect-metadata';
import { QueryRunner } from 'typeorm';
import dataSource from '../../db/typeorm.config';

const APPLY = process.env.APPLY === '1';

type Link = {
  label: string;
  table: string;      // quoted table name
  userFk: string;     // column on "users" that points at the table
  reviews: string;    // quoted reviews table
  reviewFk: string;   // column on the reviews table that points at the table
  statusJoin: (alias: string) => string;
  status: (alias: string) => string;
};

const LINKS: Link[] = [
  {
    label: 'applications',
    table: '"applications"',
    userFk: '"applicationId"',
    reviews: '"applications_reviews"',
    reviewFk: '"applicationId"',
    statusJoin: (a) => `LEFT JOIN "applications_status" ${a}_s ON ${a}_s.id = ${a}."statusId"`,
    status: (a) => `${a}_s.status`,
  },
  {
    label: 'participant-details',
    table: '"participant-details"',
    userFk: '"participantDetailsId"',
    reviews: '"participant_details_reviews"',
    reviewFk: '"participantDetailsId"',
    statusJoin: () => '',
    status: (a) => `${a}.status`,
  },
];

async function repair(qr: QueryRunner, l: Link) {
  console.log(`\n================ ${l.label} ================`);

  // 1. Cross-links: a user points at a row whose "userId" is someone else.
  const crossLinks = await qr.query(`
    SELECT u.id AS "userId", t.id AS "rowId", t."userId" AS "rowUserId"
    FROM users u
    JOIN ${l.table} t ON t.id = u.${l.userFk}
    WHERE t."userId" IS NOT NULL AND t."userId" <> u.id
  `);
  if (crossLinks.length) {
    console.table(crossLinks);
    throw new Error(`${l.label}: rows linked to two different users. Fix these by hand first.`);
  }

  // 2. Users whose users.<x>Id is NULL but who own a row through "userId".
  const adoptions = await qr.query(`
    SELECT u.id AS "userId", u.email, t.id AS "rowId"
    FROM users u
    JOIN ${l.table} t ON t."userId" = u.id
    WHERE u.${l.userFk} IS NULL
  `);
  console.log(`Users to re-link to their row: ${adoptions.length}`);
  if (adoptions.length) console.table(adoptions);
  if (APPLY && adoptions.length) {
    await qr.query(`
      UPDATE users u SET ${l.userFk} = t.id
      FROM ${l.table} t
      WHERE t."userId" = u.id AND u.${l.userFk} IS NULL
    `);
  }

  // 3. Splits: users.<x>Id points at row "us" (user side), while row "rs" (row side)
  //    carries the user's "userId". Keep the one with the most recent activity on the row,
  //    its status or its review.
  const activity = (a: string) =>
    `GREATEST(${a}."updatedAt", ${a}_r."updatedAt"${l.label === 'applications' ? `, ${a}_s."updatedAt"` : ''})`;
  const splits: any[] = await qr.query(`
    SELECT u.id AS "userId", u.email,
           us.id AS "userSideId", ${l.status('us')} AS "userSideStatus",
           ${activity('us')} AS "userSideActivity", us_r."reviewerId" AS "userSideReviewer",
           rs.id AS "rowSideId", ${l.status('rs')} AS "rowSideStatus",
           ${activity('rs')} AS "rowSideActivity", rs_r."reviewerId" AS "rowSideReviewer"
    FROM users u
    JOIN ${l.table} us ON us.id = u.${l.userFk}
    JOIN ${l.table} rs ON rs."userId" = u.id AND rs.id <> us.id
    ${l.statusJoin('us')}
    ${l.statusJoin('rs')}
    LEFT JOIN ${l.reviews} us_r ON us_r.${l.reviewFk} = us.id
    LEFT JOIN ${l.reviews} rs_r ON rs_r.${l.reviewFk} = rs.id
    ORDER BY u.id
  `);

  const keepIds = new Set<number>();      // rows step 5 must not delete
  const skippedUsers: number[] = [];      // users left untouched (both rows reviewed)
  for (const s of splits) {
    const rowSideWins = new Date(s.rowSideActivity) > new Date(s.userSideActivity);
    s.keep = rowSideWins ? s.rowSideId : s.userSideId;
    s.drop = rowSideWins ? s.userSideId : s.rowSideId;
    const keepReviewer = rowSideWins ? s.rowSideReviewer : s.userSideReviewer;
    const dropReviewer = rowSideWins ? s.userSideReviewer : s.rowSideReviewer;

    if (keepReviewer && dropReviewer) {
      s.action = 'SKIPPED: both rows reviewed, merge by hand';
      skippedUsers.push(s.userId);
      keepIds.add(s.userSideId).add(s.rowSideId);
      continue;
    }
    const moveReview = Boolean(dropReviewer);
    s.action = `keep ${s.keep}, drop ${s.drop}${moveReview ? ', move review' : ''}`;
    if (!APPLY) continue;

    if (moveReview) {
      await qr.query(`DELETE FROM ${l.reviews} WHERE ${l.reviewFk} = $1`, [s.keep]);
      await qr.query(`UPDATE ${l.reviews} SET ${l.reviewFk} = $1 WHERE ${l.reviewFk} = $2`, [s.keep, s.drop]);
    }
    if (rowSideWins) {
      // The row side already has "userId"; point the user at it.
      await qr.query(`UPDATE users SET ${l.userFk} = $1 WHERE id = $2`, [s.keep, s.userId]);
    } else {
      // Free "userId" so step 4 can set it on the user-side row.
      await qr.query(`UPDATE ${l.table} SET "userId" = NULL WHERE id = $1`, [s.drop]);
    }
  }
  console.log(`Users split across two rows: ${splits.length}`);
  if (splits.length) console.table(splits);

  // 4. Rows a user points at whose "userId" is still NULL.
  //    (Counted outside the splits, plus the splits that keep the user-side row, so the
  //    number is the same in a dry run and in APPLY mode.)
  const resolved = splits.filter((s) => !skippedUsers.includes(s.userId));
  const unlinked = await qr.query(`
    SELECT count(*)::int AS n
    FROM users u JOIN ${l.table} t ON t.id = u.${l.userFk}
    WHERE t."userId" IS NULL AND NOT (u.id = ANY($1::int[]))
  `, [splits.map((s) => s.userId)]);
  const tagged = unlinked[0].n + resolved.filter((s) => s.keep === s.userSideId).length;
  console.log(`Rows to tag with their user's id: ${tagged}`);
  if (APPLY) {
    await qr.query(`
      UPDATE ${l.table} t SET "userId" = u.id
      FROM users u
      WHERE u.${l.userFk} = t.id AND t."userId" IS NULL AND NOT (u.id = ANY($1::int[]))
    `, [skippedUsers]);
  }

  // 5. Ghosts: rows no user points at (once the steps above are applied).
  const ghosts: any[] = await qr.query(`
    SELECT t.id, t."userId", ${l.status('t')} AS status, t."createdAt", t."updatedAt", r."reviewerId"
    FROM ${l.table} t
    ${l.statusJoin('t')}
    LEFT JOIN ${l.reviews} r ON r.${l.reviewFk} = t.id
    WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.${l.userFk} = t.id)
      AND NOT EXISTS (SELECT 1 FROM users u WHERE u.id = t."userId" AND u.${l.userFk} IS NULL)
    ORDER BY t.id
  `);
  // In a dry run, the rows dropped in step 3 are not ghosts yet (and may still hold the review
  // that would be moved), so add them explicitly. In APPLY mode they already are plain ghosts.
  // Likewise the rows kept in step 3 can still look unlinked in a dry run: never list them.
  const dropIds = new Set<number>(resolved.map((s) => s.drop));
  const splitKeepIds = new Set<number>(resolved.map((s) => s.keep));
  const candidates = ghosts.filter((g) => !splitKeepIds.has(g.id));
  const kept = candidates.filter((g) => !dropIds.has(g.id) && (g.reviewerId || keepIds.has(g.id)));
  const toDelete = [...new Set([
    ...candidates.filter((g) => !kept.includes(g)).map((g) => g.id),
    ...dropIds,
  ])].sort((a, b) => a - b);

  console.log(`Ghost rows to delete: ${toDelete.length}`);
  if (toDelete.length) console.log(`  ids: ${toDelete.join(', ')}`);
  if (kept.length) {
    console.log(`Rows KEPT for manual check (reviewed ghost, or split where both rows are reviewed): ${kept.length}`);
    console.table(kept);
  }

  if (APPLY && toDelete.length) {
    if (l.label === 'applications') {
      const statuses = await qr.query(
        `SELECT id FROM "applications_status" WHERE "applicationId" = ANY($1)
         UNION
         SELECT "statusId" FROM "applications" WHERE id = ANY($1) AND "statusId" IS NOT NULL`,
        [toDelete],
      );
      await qr.query(`UPDATE "applications" SET "statusId" = NULL WHERE id = ANY($1)`, [toDelete]);
      await qr.query(`DELETE FROM "applications_status" WHERE id = ANY($1)`, [statuses.map((s) => s.id)]);
    }
    // Their (empty) reviews go with them: ON DELETE CASCADE.
    await qr.query(`DELETE FROM ${l.table} WHERE id = ANY($1)`, [toDelete]);
  }
}

async function main() {
  await dataSource.initialize();
  const qr = dataSource.createQueryRunner();
  await qr.connect();

  console.log(APPLY ? 'APPLY mode: changes will be committed.' : 'DRY RUN: nothing will be written. Re-run with APPLY=1 to apply.');

  try {
    await qr.startTransaction();
    // Block concurrent creates while we fix things.
    await qr.query(`LOCK TABLE users, "applications", "participant-details" IN SHARE ROW EXCLUSIVE MODE`);

    for (const link of LINKS) await repair(qr, link);

    if (APPLY) {
      await qr.commitTransaction();
      console.log('\n✅ Committed.');
    } else {
      await qr.rollbackTransaction();
      console.log('\nDry run finished, nothing written.');
    }
  } catch (err) {
    if (qr.isTransactionActive) await qr.rollbackTransaction();
    console.error('\n❌ Rolled back:', err);
    process.exitCode = 1;
  } finally {
    await qr.release();
    await dataSource.destroy();
  }
}

main();

import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFinalistTeamStatus1796133214358 implements MigrationInterface {
    name = 'AddFinalistTeamStatus1796133214358'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TYPE "public"."teams_status_enum" RENAME TO "teams_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."teams_status_enum" AS ENUM('APPROVED', 'NEW', 'DECLINED', 'INCOMPLETE', 'FINALIST')`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" TYPE "public"."teams_status_enum" USING "status"::"text"::"public"."teams_status_enum"`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" SET DEFAULT 'NEW'`);
        await queryRunner.query(`DROP TYPE "public"."teams_status_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."teams_status_enum_old" AS ENUM('APPROVED', 'NEW', 'DECLINED', 'INCOMPLETE')`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" TYPE "public"."teams_status_enum_old" USING "status"::"text"::"public"."teams_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" SET DEFAULT 'NEW'`);
        await queryRunner.query(`DROP TYPE "public"."teams_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."teams_status_enum_old" RENAME TO "teams_status_enum"`);
    }

}

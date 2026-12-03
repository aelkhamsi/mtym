import { MigrationInterface, QueryRunner } from "typeorm";

export class AddParticipantDetailsCompletedSteps1796227936027 implements MigrationInterface {
    name = 'AddParticipantDetailsCompletedSteps1796227936027'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "participant-details" ADD "completedSteps" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`UPDATE "participant-details" SET "completedSteps" = 5 WHERE "status" = 'COMPLETE'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "participant-details" DROP COLUMN "completedSteps"`);
    }

}

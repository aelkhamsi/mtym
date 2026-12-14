import { MigrationInterface, QueryRunner } from "typeorm";

/* Review fields of participant details: document checks and what the reviewer
 * reads in the parental authorization. Generated, then edited by hand: the four
 * document checks share one enum type, which TypeORM created once per column. */
export class AddParticipantDetailsReviewFields1797289000873 implements MigrationInterface {
    name = 'AddParticipantDetailsReviewFields1797289000873'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."participant_details_document_check" AS ENUM('VALID', 'NOT_VALID')`);
        await queryRunner.query(`CREATE TYPE "public"."participant_details_yes_no" AS ENUM('YES', 'NO')`);
        await queryRunner.query(`CREATE TYPE "public"."participant_details_reviews_lastdayexit_enum" AS ENUM('SHUTTLE', 'LEAVES_ALONE', 'PARENT_PICKUP', 'PROXY')`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "photoCheck" "public"."participant_details_document_check"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "identityDocumentCheck" "public"."participant_details_document_check"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "codeOfConductCheck" "public"."participant_details_document_check"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "parentalAuthorizationLegalizationCheck" "public"."participant_details_document_check"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "departureShuttle" "public"."participant_details_yes_no"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "lastDayExit" "public"."participant_details_reviews_lastdayexit_enum"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "proxyFullName" character varying`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "proxyIdentityNumber" character varying`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "proxyPhoneNumber" character varying`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "emergencyContactFullName" character varying`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "emergencyContactPhoneNumber" character varying`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD "medicalNotes" text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "medicalNotes"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "emergencyContactPhoneNumber"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "emergencyContactFullName"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "proxyPhoneNumber"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "proxyIdentityNumber"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "proxyFullName"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "lastDayExit"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "departureShuttle"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "parentalAuthorizationLegalizationCheck"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "codeOfConductCheck"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "identityDocumentCheck"`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP COLUMN "photoCheck"`);
        await queryRunner.query(`DROP TYPE "public"."participant_details_reviews_lastdayexit_enum"`);
        await queryRunner.query(`DROP TYPE "public"."participant_details_yes_no"`);
        await queryRunner.query(`DROP TYPE "public"."participant_details_document_check"`);
    }

}

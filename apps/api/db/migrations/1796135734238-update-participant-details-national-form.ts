import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateParticipantDetailsNationalForm1796135734238 implements MigrationInterface {
    name = 'UpdateParticipantDetailsNationalForm1796135734238'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "participant-details" ADD "secondContactFullName" character varying NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "participant-details" ADD "secondContactPhoneNumber" character varying NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "participant-details" ADD "hasIllnessOrDisability" character varying NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "participant-details" ADD "illnessOrDisabilityDetails" text`);
        await queryRunner.query(`ALTER TABLE "participant-details" ADD "specialAccommodationsDetails" text`);
        await queryRunner.query(`ALTER TABLE "participant-details" ADD "estimatedArrivalTime" character varying NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "participant-details" ADD "roommatePreference" character varying NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "participant-details" ADD "fileIdentityDocumentUrl" character varying`);
        await queryRunner.query(`ALTER TABLE "participant-details" ADD "fileCodeOfConductUrl" character varying`);
        await queryRunner.query(`ALTER TABLE "participant-details" ADD "filePrescriptionUrl" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "participant-details" DROP COLUMN "filePrescriptionUrl"`);
        await queryRunner.query(`ALTER TABLE "participant-details" DROP COLUMN "fileCodeOfConductUrl"`);
        await queryRunner.query(`ALTER TABLE "participant-details" DROP COLUMN "fileIdentityDocumentUrl"`);
        await queryRunner.query(`ALTER TABLE "participant-details" DROP COLUMN "roommatePreference"`);
        await queryRunner.query(`ALTER TABLE "participant-details" DROP COLUMN "estimatedArrivalTime"`);
        await queryRunner.query(`ALTER TABLE "participant-details" DROP COLUMN "specialAccommodationsDetails"`);
        await queryRunner.query(`ALTER TABLE "participant-details" DROP COLUMN "illnessOrDisabilityDetails"`);
        await queryRunner.query(`ALTER TABLE "participant-details" DROP COLUMN "hasIllnessOrDisability"`);
        await queryRunner.query(`ALTER TABLE "participant-details" DROP COLUMN "secondContactPhoneNumber"`);
        await queryRunner.query(`ALTER TABLE "participant-details" DROP COLUMN "secondContactFullName"`);
    }

}

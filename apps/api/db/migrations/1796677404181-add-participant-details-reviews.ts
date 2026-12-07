import { MigrationInterface, QueryRunner } from "typeorm";

export class AddParticipantDetailsReviews1796677404181 implements MigrationInterface {
    name = 'AddParticipantDetailsReviews1796677404181'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "participant_details_reviews" ("id" SERIAL NOT NULL, "reviewerId" character varying, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "participantDetailsId" integer NOT NULL, CONSTRAINT "REL_f4d844a2af6cb7cc64903f8700" UNIQUE ("participantDetailsId"), CONSTRAINT "PK_ee0fd747e260a7908a1d1072c79" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" ADD CONSTRAINT "FK_f4d844a2af6cb7cc64903f87000" FOREIGN KEY ("participantDetailsId") REFERENCES "participant-details"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "participant_details_reviews" DROP CONSTRAINT "FK_f4d844a2af6cb7cc64903f87000"`);
        await queryRunner.query(`DROP TABLE "participant_details_reviews"`);
    }

}

import { MigrationInterface, QueryRunner } from "typeorm";

export class TimeEntryAudit1798218788534 implements MigrationInterface {
    name = 'TimeEntryAudit1798218788534'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "time_entry_change" ("id" SERIAL NOT NULL, "entryId" integer NOT NULL, "actorId" integer NOT NULL, "action" character varying NOT NULL, "before" jsonb, "after" jsonb, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_78e1e48077f17f69eae4226c49d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_a1185e9c99c2e4ca9d9e5a0bfb" ON "time_entry_change" ("entryId") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_a1185e9c99c2e4ca9d9e5a0bfb"`);
        await queryRunner.query(`DROP TABLE "time_entry_change"`);
    }

}

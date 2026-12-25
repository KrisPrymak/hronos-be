import { MigrationInterface, QueryRunner } from "typeorm";

export class ArchivePeopleAndProjects1798218723545 implements MigrationInterface {
    name = 'ArchivePeopleAndProjects1798218723545'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "archivedAt" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "project" ADD "archivedAt" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "project" DROP COLUMN "archivedAt"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "archivedAt"`);
    }

}

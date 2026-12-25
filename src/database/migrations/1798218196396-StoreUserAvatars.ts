import { MigrationInterface, QueryRunner } from "typeorm";

export class StoreUserAvatars1798218196396 implements MigrationInterface {
    name = 'StoreUserAvatars1798218196396'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "avatarBytes" bytea`);
        await queryRunner.query(`ALTER TABLE "user" ADD "avatarMime" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "avatarMime"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "avatarBytes"`);
    }

}

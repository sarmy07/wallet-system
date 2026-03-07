import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedReferenceToTransactionTable1772846869367 implements MigrationInterface {
    name = 'AddedReferenceToTransactionTable1772846869367'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "transaction" ADD "reference" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "transaction" ADD CONSTRAINT "UQ_0b12a144bdc7678b6ddb0b913fc" UNIQUE ("reference")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "transaction" DROP CONSTRAINT "UQ_0b12a144bdc7678b6ddb0b913fc"`);
        await queryRunner.query(`ALTER TABLE "transaction" DROP COLUMN "reference"`);
    }

}

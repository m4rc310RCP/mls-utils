import { MigrationInterface, QueryRunner } from "typeorm";

export class RenameMunicipalSeatFlag1795990166108 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.renameColumn(
      "CAD_DISTRITO",
      "in_sede_municipal",
      "in_municipio",
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.renameColumn(
      "CAD_DISTRITO",
      "in_municipio",
      "in_sede_municipal",
    );
  }
}

import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class CreateExampleTable1764420000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "CAD_EXAMPLE",
        comment: "Entidade de exemplo.",
        columns: [
          {
            name: "id_example",
            type: "int",
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          {
            name: "nm_example",
            type: "varchar",
            length: "100",
            isNullable: false,
          },
          {
            name: "dt_criacao",
            type: "datetime",
            isNullable: false,
          },
          {
            name: "dt_transacao",
            type: "datetime",
            isNullable: true,
          },
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("CAD_EXAMPLE");
  }
}

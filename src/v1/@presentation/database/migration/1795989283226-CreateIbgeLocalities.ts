import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from "typeorm";
import ibgeLocalidades from "../data/ibge-localidades.v1.json";

type SeedValue = string | number | boolean;

async function insertRows(
  queryRunner: QueryRunner,
  tableName: string,
  columns: readonly string[],
  rows: ReadonlyArray<ReadonlyArray<SeedValue>>,
): Promise<void> {
  const batchSize = 500;
  const columnNames = columns.map((column) => `\`${column}\``).join(", ");
  const rowTemplate = `(${columns.map(() => "?").join(", ")})`;

  for (let offset = 0; offset < rows.length; offset += batchSize) {
    const batch = rows.slice(offset, offset + batchSize);
    if (batch.some((row) => row.length !== columns.length)) {
      throw new Error(`Invalid seed row for ${tableName}.`);
    }

    const placeholders = batch.map(() => rowTemplate).join(", ");
    const parameters = batch.flatMap((row) => [...row]);
    await queryRunner.query(
      `INSERT INTO \`${tableName}\` (${columnNames}) VALUES ${placeholders}`,
      parameters,
    );
  }
}

export class CreateIbgeLocalities1795989283226 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "CAD_REGIAO",
        comment: "Regiões geográficas do Brasil.",
        columns: [
          { name: "id_regiao", type: "int", isPrimary: true },
          { name: "nm_regiao", type: "varchar", length: "50" },
          { name: "sg_regiao", type: "varchar", length: "2" },
        ],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: "CAD_ESTADO",
        comment: "Unidades federativas do Brasil.",
        columns: [
          { name: "id_estado", type: "int", isPrimary: true },
          { name: "nm_estado", type: "varchar", length: "50" },
          { name: "sg_estado", type: "char", length: "2" },
          { name: "id_regiao", type: "int" },
        ],
        indices: [
          new TableIndex({
            name: "IDX_CAD_ESTADO_REGIAO",
            columnNames: ["id_regiao"],
          }),
        ],
        foreignKeys: [
          new TableForeignKey({
            name: "FK_CAD_ESTADO_REGIAO",
            columnNames: ["id_regiao"],
            referencedTableName: "CAD_REGIAO",
            referencedColumnNames: ["id_regiao"],
            onDelete: "RESTRICT",
            onUpdate: "CASCADE",
          }),
        ],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: "CAD_MUNICIPIO",
        comment: "Municípios do Brasil.",
        columns: [
          { name: "id_municipio", type: "int", isPrimary: true },
          { name: "nm_municipio", type: "varchar", length: "100" },
          { name: "id_estado", type: "int" },
        ],
        indices: [
          new TableIndex({
            name: "IDX_CAD_MUNICIPIO_ESTADO",
            columnNames: ["id_estado"],
          }),
        ],
        foreignKeys: [
          new TableForeignKey({
            name: "FK_CAD_MUNICIPIO_ESTADO",
            columnNames: ["id_estado"],
            referencedTableName: "CAD_ESTADO",
            referencedColumnNames: ["id_estado"],
            onDelete: "RESTRICT",
            onUpdate: "CASCADE",
          }),
        ],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: "CAD_DISTRITO",
        comment: "Distritos do Brasil.",
        columns: [
          { name: "id_distrito", type: "int", isPrimary: true },
          { name: "nm_distrito", type: "varchar", length: "100" },
          { name: "id_municipio", type: "int" },
          { name: "in_sede_municipal", type: "boolean" },
        ],
        indices: [
          new TableIndex({
            name: "IDX_CAD_DISTRITO_MUNICIPIO",
            columnNames: ["id_municipio"],
          }),
        ],
        foreignKeys: [
          new TableForeignKey({
            name: "FK_CAD_DISTRITO_MUNICIPIO",
            columnNames: ["id_municipio"],
            referencedTableName: "CAD_MUNICIPIO",
            referencedColumnNames: ["id_municipio"],
            onDelete: "RESTRICT",
            onUpdate: "CASCADE",
          }),
        ],
      }),
    );

    await insertRows(
      queryRunner,
      "CAD_REGIAO",
      ["id_regiao", "nm_regiao", "sg_regiao"],
      ibgeLocalidades.regioes.map((region) => [
        region.id_regiao,
        region.nm_regiao,
        region.sg_regiao,
      ]),
    );
    await insertRows(
      queryRunner,
      "CAD_ESTADO",
      ["id_estado", "nm_estado", "sg_estado", "id_regiao"],
      ibgeLocalidades.estados.map((state) => [
        state.id_estado,
        state.nm_estado,
        state.sg_estado,
        state.id_regiao,
      ]),
    );
    await insertRows(
      queryRunner,
      "CAD_MUNICIPIO",
      ["id_municipio", "nm_municipio", "id_estado"],
      ibgeLocalidades.municipios.map((municipality) => [
        municipality.id_municipio,
        municipality.nm_municipio,
        municipality.id_estado,
      ]),
    );
    await insertRows(
      queryRunner,
      "CAD_DISTRITO",
      ["id_distrito", "nm_distrito", "id_municipio", "in_sede_municipal"],
      ibgeLocalidades.distritos.map((district) => [
        district.id_distrito,
        district.nm_distrito,
        district.id_municipio,
        district.in_sede_municipal,
      ]),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("CAD_DISTRITO");
    await queryRunner.dropTable("CAD_MUNICIPIO");
    await queryRunner.dropTable("CAD_ESTADO");
    await queryRunner.dropTable("CAD_REGIAO");
  }
}

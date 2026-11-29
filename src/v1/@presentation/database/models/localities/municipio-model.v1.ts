import { Column, Entity, Index, PrimaryColumn } from "typeorm";

@Entity({ name: "CAD_MUNICIPIO", comment: "Municípios do Brasil." })
@Index("IDX_CAD_MUNICIPIO_ESTADO", ["stateId"])
export class Municipio {
  @PrimaryColumn({ name: "id_municipio", type: "int" })
  id!: number;

  @Column({ name: "nm_municipio", type: "varchar", length: 100 })
  name!: string;

  @Column({ name: "id_estado", type: "int" })
  stateId!: number;
}

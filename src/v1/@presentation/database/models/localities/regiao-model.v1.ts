import { Column, Entity, PrimaryColumn } from "typeorm";

@Entity({ name: "CAD_REGIAO", comment: "Regiões geográficas do Brasil." })
export class Regiao {
  @PrimaryColumn({ name: "id_regiao", type: "int" })
  id!: number;

  @Column({ name: "nm_regiao", type: "varchar", length: 50 })
  name!: string;

  @Column({ name: "sg_regiao", type: "varchar", length: 2 })
  abbreviation!: string;
}

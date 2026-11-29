import { Column, Entity, Index, PrimaryColumn } from "typeorm";

@Entity({ name: "CAD_ESTADO", comment: "Unidades federativas do Brasil." })
@Index("IDX_CAD_ESTADO_REGIAO", ["regionId"])
export class Estado {
  @PrimaryColumn({ name: "id_estado", type: "int" })
  id!: number;

  @Column({ name: "nm_estado", type: "varchar", length: 50 })
  name!: string;

  @Column({ name: "sg_estado", type: "char", length: 2 })
  abbreviation!: string;

  @Column({ name: "id_regiao", type: "int" })
  regionId!: number;
}

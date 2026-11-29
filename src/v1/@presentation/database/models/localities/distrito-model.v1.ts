import { Column, Entity, Index, PrimaryColumn } from "typeorm";

@Entity({ name: "CAD_DISTRITO", comment: "Distritos do Brasil." })
@Index("IDX_CAD_DISTRITO_MUNICIPIO", ["municipalityId"])
export class Distrito {
  @PrimaryColumn({ name: "id_distrito", type: "int" })
  id!: number;

  @Column({ name: "nm_distrito", type: "varchar", length: 100 })
  name!: string;

  @Column({ name: "id_municipio", type: "int" })
  municipalityId!: number;

  @Column({ name: "in_municipio", type: "boolean" })
  isMunicipalSeat!: boolean;
}

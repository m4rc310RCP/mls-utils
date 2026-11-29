import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({ name: "CAD_EXAMPLE", comment: "Entidade de exemplo." })
export class Example {
  @PrimaryGeneratedColumn({ name: "id_example", type: "int" })
  id!: number;

  @Column({ name: "nm_example", type: "varchar", length: 100 })
  name!: string;

  @Column({ name: "dt_criacao", type: "datetime" })
  createdAt!: Date;

  @Column({ name: "dt_transacao", type: "datetime", nullable: true })
  updatedAt!: Date | null;

  @BeforeInsert()
  setCreation(): void {
    this.createdAt = new Date();
  }

  @BeforeUpdate()
  updateTransaction(): void {
    this.updatedAt = new Date();
  }
}

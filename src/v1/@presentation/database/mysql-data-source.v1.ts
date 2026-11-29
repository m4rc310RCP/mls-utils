import "reflect-metadata";
import dotenv from "dotenv";
import path from "path";
import { DataSource } from "typeorm";

dotenv.config();

const isProd = process.env.NODE_ENV === "production";

export const MySQLDataSource = new DataSource({
  type: "mysql",
  url: process.env.DATABASE_URL,
  synchronize: false,
  entities: [
    isProd
      ? path.join(__dirname, "./models/**/*.js")
      : "src/v1/@presentation/database/models/**/*.ts",
  ],
  migrations: [
    isProd
      ? path.join(__dirname, "./migration/**/*.js")
      : "src/v1/@presentation/database/migration/**/*.ts",
  ],
});

import "reflect-metadata";
import dotenv from "dotenv";
import cors from "cors";
import express from "express";
import type { Server } from "http";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger.json";
import { AppDataSource } from "./database/data-source";
import { errorMiddleware } from "./middleware/errors/error-middleware.v1";
import { requestLogger } from "./middleware/logging/request-logger.v1";
import { RegisterRoutes } from "./routes/routes";

dotenv.config();

export const app = express();

app.use(requestLogger);
app.use(cors());
app.use(express.json());

async function closeServer(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }
}

export async function startServer(): Promise<void> {
  try {
    await AppDataSource.initialize();
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "UnknownError";
    console.error(
      JSON.stringify({
        error: "Database connection failed; server will not start",
        errorType,
      }),
    );
    process.exitCode = 1;
    return;
  }

  RegisterRoutes(app);
  app.use(errorMiddleware);
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  app.get("/swagger", (_req, res) => res.json(swaggerDocument));

  const port = Number(process.env.PORT ?? 3000);
  const server = app.listen(port, () => {
    console.info(`API listening on port ${port}`);
  });

  let isShuttingDown = false;
  const shutdown = (signal: NodeJS.Signals): void => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;
    console.info(`Received ${signal}; shutting down`);
    void closeServer(server).catch((error: unknown) => {
      const errorType = error instanceof Error ? error.name : "UnknownError";
      console.error(
        JSON.stringify({
          error: "Graceful shutdown failed",
          errorType,
        }),
      );
      process.exitCode = 1;
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

if (require.main === module) {
  void startServer();
}

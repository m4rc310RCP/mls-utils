import { ErrorRequestHandler } from "express";
import { ValidateError } from "tsoa";
import { IHealthResponse } from "../../database/dtos/health-dto.v1";

function errorResponse(status: number, message: string): IHealthResponse {
  return {
    nr_status: status,
    ds_mensagem: message,
  };
}

export const errorMiddleware: ErrorRequestHandler = (error, req, res, next) => {
  const requestId = res.getHeader("X-Request-Id");

  if (error instanceof ValidateError) {
    console.warn(
      JSON.stringify({
        requestId,
        error: "Request validation failed",
      }),
    );
    res.status(400).json(errorResponse(400, "Requisição inválida"));
    return;
  }

  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json(errorResponse(400, "JSON inválido"));
    return;
  }

  if (res.headersSent) {
    next(error);
    return;
  }

  console.error(
    JSON.stringify({
      requestId,
      error: "Unexpected request error",
      errorType: error instanceof Error ? error.name : "UnknownError",
    }),
  );
  res.status(500).json(errorResponse(500, "Erro interno do servidor"));
};

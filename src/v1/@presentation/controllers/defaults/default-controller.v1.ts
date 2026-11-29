import { Controller } from "tsoa";
import { IHealthResponse } from "../../database/dtos/health-dto.v1";
import { IPaginacao } from "../../database/dtos/paginacao-dto.v1";

export class MController extends Controller {
  protected buildResponse(
    status: number,
    data: undefined,
    message: string,
  ): IHealthResponse;
  protected buildResponse<T extends object>(
    status: number,
    data: T,
    message: string,
  ): IHealthResponse & T;
  protected buildResponse(
    status: number,
    data: object | undefined,
    message: string,
  ): IHealthResponse {
    this.setStatus(status);
    return {
      ...(data ?? {}),
      nr_status: status,
      ds_mensagem: message,
    };
  }

  protected buildPaginatedResponse<T extends object>(
    status: number,
    data: T[],
    total: number,
    pagina: number,
    limite: number,
    message: string,
  ): IHealthResponse & { dados: T[]; paginacao: IPaginacao } {
    return this.buildResponse(
      status,
      {
        dados: data,
        paginacao: {
          pagina,
          limite,
          total,
          total_paginas: Math.ceil(total / limite),
        },
      },
      message,
    );
  }

  protected buildResponseError(
    status: number,
    message: string,
  ): IHealthResponse {
    this.setStatus(status);
    return {
      nr_status: status,
      ds_mensagem: message,
    };
  }
}

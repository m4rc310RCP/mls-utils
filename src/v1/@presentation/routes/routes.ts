/* tslint:disable */
/* eslint-disable */
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import type { TsoaRoute } from "@tsoa/runtime";
import { fetchMiddlewares, ExpressTemplateService } from "@tsoa/runtime";
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { LocalidadesController } from "./../controllers/localidades/localidades-controller.v1";
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { HealthController } from "./../controllers/health/health-controller.v1";
import type {
  Request as ExRequest,
  Response as ExResponse,
  RequestHandler,
  Router,
} from "express";

// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

const models: TsoaRoute.Models = {
  IDistrito: {
    dataType: "refObject",
    properties: {
      id_distrito: { dataType: "double", required: true },
      nm_distrito: { dataType: "string", required: true },
      id_municipio: { dataType: "double", required: true },
      in_municipio: { dataType: "boolean", required: true },
    },
    additionalProperties: false,
  },
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  IPaginacao: {
    dataType: "refObject",
    properties: {
      pagina: { dataType: "double", required: true },
      limite: { dataType: "double", required: true },
      total: { dataType: "double", required: true },
      total_paginas: { dataType: "double", required: true },
    },
    additionalProperties: false,
  },
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  IDistritosResponse: {
    dataType: "refObject",
    properties: {
      nr_status: { dataType: "double", required: true },
      ds_mensagem: { dataType: "string", required: true },
      dados: {
        dataType: "array",
        array: { dataType: "refObject", ref: "IDistrito" },
        required: true,
      },
      paginacao: { ref: "IPaginacao", required: true },
    },
    additionalProperties: false,
  },
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  IMunicipio: {
    dataType: "refObject",
    properties: {
      id_municipio: { dataType: "double", required: true },
      nm_municipio: { dataType: "string", required: true },
      id_estado: { dataType: "double", required: true },
    },
    additionalProperties: false,
  },
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  IMunicipiosResponse: {
    dataType: "refObject",
    properties: {
      nr_status: { dataType: "double", required: true },
      ds_mensagem: { dataType: "string", required: true },
      dados: {
        dataType: "array",
        array: { dataType: "refObject", ref: "IMunicipio" },
        required: true,
      },
      paginacao: { ref: "IPaginacao", required: true },
    },
    additionalProperties: false,
  },
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  IEstado: {
    dataType: "refObject",
    properties: {
      id_estado: { dataType: "double", required: true },
      nm_estado: { dataType: "string", required: true },
      sg_estado: { dataType: "string", required: true },
      id_regiao: { dataType: "double", required: true },
    },
    additionalProperties: false,
  },
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  IEstadosResponse: {
    dataType: "refObject",
    properties: {
      nr_status: { dataType: "double", required: true },
      ds_mensagem: { dataType: "string", required: true },
      dados: {
        dataType: "array",
        array: { dataType: "refObject", ref: "IEstado" },
        required: true,
      },
      paginacao: { ref: "IPaginacao", required: true },
    },
    additionalProperties: false,
  },
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  IRegiao: {
    dataType: "refObject",
    properties: {
      id_regiao: { dataType: "double", required: true },
      nm_regiao: { dataType: "string", required: true },
      sg_regiao: { dataType: "string", required: true },
    },
    additionalProperties: false,
  },
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  IRegioesResponse: {
    dataType: "refObject",
    properties: {
      nr_status: { dataType: "double", required: true },
      ds_mensagem: { dataType: "string", required: true },
      dados: {
        dataType: "array",
        array: { dataType: "refObject", ref: "IRegiao" },
        required: true,
      },
      paginacao: { ref: "IPaginacao", required: true },
    },
    additionalProperties: false,
  },
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  IHealthResponse: {
    dataType: "refObject",
    properties: {
      nr_status: { dataType: "double", required: true },
      ds_mensagem: { dataType: "string", required: true },
    },
    additionalProperties: false,
  },
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
};
const templateService = new ExpressTemplateService(models, {
  noImplicitAdditionalProperties: "throw-on-extras",
  bodyCoercion: true,
});

// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

export function RegisterRoutes(app: Router) {
  // ###########################################################################################################
  //  NOTE: If you do not see routes for all of your controllers in this file, then you might not have informed tsoa of where to look
  //      Please look into the "controllerPathGlobs" config option described in the readme: https://github.com/lukeautry/tsoa
  // ###########################################################################################################

  const argsLocalidadesController_getDistritos: Record<
    string,
    TsoaRoute.ParameterSchema
  > = {
    nome: { in: "query", name: "nome", dataType: "string" },
    sg_estado: { in: "query", name: "sg_estado", dataType: "string" },
    id_municipio: { in: "query", name: "id_municipio", dataType: "double" },
    pagina: { in: "query", name: "pagina", dataType: "double" },
    limite: { in: "query", name: "limite", dataType: "double" },
  };
  app.get(
    "/v1/localidades/distritos",
    ...fetchMiddlewares<RequestHandler>(LocalidadesController),
    ...fetchMiddlewares<RequestHandler>(
      LocalidadesController.prototype.getDistritos,
    ),

    async function LocalidadesController_getDistritos(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsLocalidadesController_getDistritos,
          request,
          response,
        });

        const controller = new LocalidadesController();

        await templateService.apiHandler({
          methodName: "getDistritos",
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsLocalidadesController_getMunicipios: Record<
    string,
    TsoaRoute.ParameterSchema
  > = {
    nome: { in: "query", name: "nome", dataType: "string" },
    sg_estado: { in: "query", name: "sg_estado", dataType: "string" },
    id_estado: { in: "query", name: "id_estado", dataType: "double" },
    pagina: { in: "query", name: "pagina", dataType: "double" },
    limite: { in: "query", name: "limite", dataType: "double" },
  };
  app.get(
    "/v1/localidades/municipios",
    ...fetchMiddlewares<RequestHandler>(LocalidadesController),
    ...fetchMiddlewares<RequestHandler>(
      LocalidadesController.prototype.getMunicipios,
    ),

    async function LocalidadesController_getMunicipios(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsLocalidadesController_getMunicipios,
          request,
          response,
        });

        const controller = new LocalidadesController();

        await templateService.apiHandler({
          methodName: "getMunicipios",
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsLocalidadesController_getEstados: Record<
    string,
    TsoaRoute.ParameterSchema
  > = {
    nome: { in: "query", name: "nome", dataType: "string" },
    sg_estado: { in: "query", name: "sg_estado", dataType: "string" },
    id_regiao: { in: "query", name: "id_regiao", dataType: "double" },
    pagina: { in: "query", name: "pagina", dataType: "double" },
    limite: { in: "query", name: "limite", dataType: "double" },
  };
  app.get(
    "/v1/localidades/estados",
    ...fetchMiddlewares<RequestHandler>(LocalidadesController),
    ...fetchMiddlewares<RequestHandler>(
      LocalidadesController.prototype.getEstados,
    ),

    async function LocalidadesController_getEstados(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsLocalidadesController_getEstados,
          request,
          response,
        });

        const controller = new LocalidadesController();

        await templateService.apiHandler({
          methodName: "getEstados",
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsLocalidadesController_getRegioes: Record<
    string,
    TsoaRoute.ParameterSchema
  > = {
    nome: { in: "query", name: "nome", dataType: "string" },
    pagina: { in: "query", name: "pagina", dataType: "double" },
    limite: { in: "query", name: "limite", dataType: "double" },
  };
  app.get(
    "/v1/localidades/regioes",
    ...fetchMiddlewares<RequestHandler>(LocalidadesController),
    ...fetchMiddlewares<RequestHandler>(
      LocalidadesController.prototype.getRegioes,
    ),

    async function LocalidadesController_getRegioes(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsLocalidadesController_getRegioes,
          request,
          response,
        });

        const controller = new LocalidadesController();

        await templateService.apiHandler({
          methodName: "getRegioes",
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsHealthController_getHealth: Record<
    string,
    TsoaRoute.ParameterSchema
  > = {};
  app.get(
    "/v1/health",
    ...fetchMiddlewares<RequestHandler>(HealthController),
    ...fetchMiddlewares<RequestHandler>(HealthController.prototype.getHealth),

    async function HealthController_getHealth(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsHealthController_getHealth,
          request,
          response,
        });

        const controller = new HealthController();

        await templateService.apiHandler({
          methodName: "getHealth",
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
}

// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

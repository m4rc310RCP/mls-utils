import { Get, Query, Route, Tags, ValidateError } from "tsoa";
import type { ObjectLiteral, SelectQueryBuilder } from "typeorm";
import { AppDataSource } from "../../database/data-source";
import {
  IDistritosResponse,
  IEstadosResponse,
  IMunicipiosResponse,
  IRegioesResponse,
} from "../../database/dtos/localidades-dto.v1";
import { Distrito } from "../../database/models/localities/distrito-model.v1";
import { Estado } from "../../database/models/localities/estado-model.v1";
import { Municipio } from "../../database/models/localities/municipio-model.v1";
import { Regiao } from "../../database/models/localities/regiao-model.v1";
import { MController } from "../defaults/default-controller.v1";

interface PaginationParameters {
  pagina: number;
  limite: number;
  offset: number;
}

function getPaginationParameters(
  pagina?: number,
  limite?: number,
): PaginationParameters {
  const currentPage = pagina ?? 1;
  const pageSize = limite ?? 20;
  const errors: Record<string, { message: string }> = {};

  if (!Number.isInteger(currentPage) || currentPage < 1) {
    errors.pagina = { message: "pagina deve ser um inteiro maior que zero" };
  }
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
    errors.limite = { message: "limite deve ser um inteiro entre 1 e 100" };
  }

  const offset = (currentPage - 1) * pageSize;
  if (
    Number.isInteger(currentPage) &&
    Number.isInteger(pageSize) &&
    currentPage > 0 &&
    pageSize > 0 &&
    !Number.isSafeInteger(offset)
  ) {
    errors.pagina = { message: "pagina excede o intervalo permitido" };
  }

  if (Object.keys(errors).length > 0) {
    throw new ValidateError(errors, "Parâmetros de paginação inválidos");
  }

  return { pagina: currentPage, limite: pageSize, offset };
}

function getNamePattern(nome?: string): string | undefined {
  if (nome === undefined) {
    return undefined;
  }

  const normalizedName = nome.trim();
  if (normalizedName.length === 0) {
    throw new ValidateError(
      { nome: { message: "nome não pode ser vazio" } },
      "Parâmetro de busca inválido",
    );
  }

  const escapedName = normalizedName.replace(/[!%_]/g, "!$&").toLowerCase();
  return `%${escapedName}%`;
}

function getStateAbbreviation(sg_estado?: string): string | undefined {
  if (sg_estado === undefined) {
    return undefined;
  }

  const normalizedUf = sg_estado.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalizedUf)) {
    throw new ValidateError(
      {
        sg_estado: { message: "sg_estado deve conter uma UF com duas letras" },
      },
      "Parâmetro de UF inválido",
    );
  }

  return normalizedUf;
}

function addNameFilter<T extends ObjectLiteral>(
  query: SelectQueryBuilder<T>,
  columnName: string,
  namePattern?: string,
): void {
  if (namePattern !== undefined) {
    query.andWhere(`LOWER(${columnName}) LIKE :nome ESCAPE '!'`, {
      nome: namePattern,
    });
  }
}

@Route("localidades")
@Tags("Localidades")
export class LocalidadesController extends MController {
  /**
   * Consulta distritos por nome, município ou UF. Para listar todos os distritos
   * de um município identificado pelo nome, primeiro consulte
   * GET /v1/localidades/municipios com nome e, se necessário, sg_estado.
   * Confirme o município correspondente, passe seu id_municipio nesta operação
   * e percorra as páginas até paginacao.total_paginas para obter todos os
   * distritos vinculados. Se houver mais de um município com o mesmo nome e a
   * UF não for conhecida, peça esclarecimento em vez de escolher um resultado.
   * @param nome Busca parcial, sem diferenciar maiúsculas/minúsculas.
   * @param sg_estado Filtra pela sigla da unidade federativa.
   * @param id_municipio Código IBGE do município; retorna todos os seus distritos.
   * @param pagina Página solicitada (padrão: 1).
   * @param limite Registros por página (padrão: 20; máximo: 100).
   */
  @Get("/distritos")
  public async getDistritos(
    @Query() nome?: string,
    @Query() sg_estado?: string,
    @Query() id_municipio?: number,
    @Query() pagina?: number,
    @Query() limite?: number,
  ): Promise<IDistritosResponse> {
    const pagination = getPaginationParameters(pagina, limite);
    const namePattern = getNamePattern(nome);
    const stateAbbreviation = getStateAbbreviation(sg_estado);
    const query =
      AppDataSource.getRepository(Distrito).createQueryBuilder("distrito");

    if (id_municipio !== undefined) {
      query.andWhere("distrito.municipalityId = :id_municipio", {
        id_municipio,
      });
    }
    if (stateAbbreviation !== undefined) {
      query
        .innerJoin(
          Municipio,
          "municipio",
          "municipio.id = distrito.municipalityId",
        )
        .innerJoin(Estado, "estado", "estado.id = municipio.stateId")
        .andWhere("estado.abbreviation = :sg_estado", {
          sg_estado: stateAbbreviation,
        });
    }
    addNameFilter(query, "distrito.name", namePattern);

    const [districts, total] = await query
      .orderBy("distrito.id", "ASC")
      .skip(pagination.offset)
      .take(pagination.limite)
      .getManyAndCount();

    return this.buildPaginatedResponse(
      200,
      districts.map((district) => ({
        id_distrito: district.id,
        nm_distrito: district.name,
        id_municipio: district.municipalityId,
        in_municipio: district.isMunicipalSeat,
      })),
      total,
      pagination.pagina,
      pagination.limite,
      "OK",
    );
  }

  /**
   * Consulta municípios por nome, estado ou UF. Use esta operação para resolver
   * o código id_municipio quando a solicitação informar o nome do município;
   * depois, consulte GET /v1/localidades/distritos com esse código para listar
   * os distritos vinculados. Confira todas as páginas ao procurar o município
   * exato e use a UF para desambiguar nomes repetidos.
   * @param nome Busca parcial, sem diferenciar maiúsculas/minúsculas.
   * @param sg_estado Filtra pela sigla da unidade federativa.
   * @param id_estado Filtra pelo código IBGE do estado.
   * @param pagina Página solicitada (padrão: 1).
   * @param limite Registros por página (padrão: 20; máximo: 100).
   */
  @Get("/municipios")
  public async getMunicipios(
    @Query() nome?: string,
    @Query() sg_estado?: string,
    @Query() id_estado?: number,
    @Query() pagina?: number,
    @Query() limite?: number,
  ): Promise<IMunicipiosResponse> {
    const pagination = getPaginationParameters(pagina, limite);
    const namePattern = getNamePattern(nome);
    const stateAbbreviation = getStateAbbreviation(sg_estado);
    const query =
      AppDataSource.getRepository(Municipio).createQueryBuilder("municipio");

    if (id_estado !== undefined) {
      query.andWhere("municipio.stateId = :id_estado", { id_estado });
    }
    if (stateAbbreviation !== undefined) {
      query
        .innerJoin(Estado, "estado", "estado.id = municipio.stateId")
        .andWhere("estado.abbreviation = :sg_estado", {
          sg_estado: stateAbbreviation,
        });
    }
    addNameFilter(query, "municipio.name", namePattern);

    const [municipalities, total] = await query
      .orderBy("municipio.id", "ASC")
      .skip(pagination.offset)
      .take(pagination.limite)
      .getManyAndCount();

    return this.buildPaginatedResponse(
      200,
      municipalities.map((municipality) => ({
        id_municipio: municipality.id,
        nm_municipio: municipality.name,
        id_estado: municipality.stateId,
      })),
      total,
      pagination.pagina,
      pagination.limite,
      "OK",
    );
  }

  /**
   * Consulta estados por nome, UF ou região.
   * @param nome Busca parcial, sem diferenciar maiúsculas/minúsculas.
   * @param sg_estado Filtra pela sigla da unidade federativa.
   * @param id_regiao Filtra pelo código IBGE da região.
   * @param pagina Página solicitada (padrão: 1).
   * @param limite Registros por página (padrão: 20; máximo: 100).
   */
  @Get("/estados")
  public async getEstados(
    @Query() nome?: string,
    @Query() sg_estado?: string,
    @Query() id_regiao?: number,
    @Query() pagina?: number,
    @Query() limite?: number,
  ): Promise<IEstadosResponse> {
    const pagination = getPaginationParameters(pagina, limite);
    const namePattern = getNamePattern(nome);
    const stateAbbreviation = getStateAbbreviation(sg_estado);
    const query =
      AppDataSource.getRepository(Estado).createQueryBuilder("estado");

    if (id_regiao !== undefined) {
      query.andWhere("estado.regionId = :id_regiao", { id_regiao });
    }
    if (stateAbbreviation !== undefined) {
      query.andWhere("estado.abbreviation = :sg_estado", {
        sg_estado: stateAbbreviation,
      });
    }
    addNameFilter(query, "estado.name", namePattern);

    const [states, total] = await query
      .orderBy("estado.id", "ASC")
      .skip(pagination.offset)
      .take(pagination.limite)
      .getManyAndCount();

    return this.buildPaginatedResponse(
      200,
      states.map((state) => ({
        id_estado: state.id,
        nm_estado: state.name,
        sg_estado: state.abbreviation,
        id_regiao: state.regionId,
      })),
      total,
      pagination.pagina,
      pagination.limite,
      "OK",
    );
  }

  /**
   * Consulta regiões por nome.
   * @param nome Busca parcial, sem diferenciar maiúsculas/minúsculas.
   * @param pagina Página solicitada (padrão: 1).
   * @param limite Registros por página (padrão: 20; máximo: 100).
   */
  @Get("/regioes")
  public async getRegioes(
    @Query() nome?: string,
    @Query() pagina?: number,
    @Query() limite?: number,
  ): Promise<IRegioesResponse> {
    const pagination = getPaginationParameters(pagina, limite);
    const namePattern = getNamePattern(nome);
    const query =
      AppDataSource.getRepository(Regiao).createQueryBuilder("regiao");

    addNameFilter(query, "regiao.name", namePattern);

    const [regions, total] = await query
      .orderBy("regiao.id", "ASC")
      .skip(pagination.offset)
      .take(pagination.limite)
      .getManyAndCount();

    return this.buildPaginatedResponse(
      200,
      regions.map((region) => ({
        id_regiao: region.id,
        nm_regiao: region.name,
        sg_regiao: region.abbreviation,
      })),
      total,
      pagination.pagina,
      pagination.limite,
      "OK",
    );
  }
}

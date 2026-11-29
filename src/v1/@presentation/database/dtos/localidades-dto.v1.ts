import { IHealthResponse } from "./health-dto.v1";
import { IPaginacao } from "./paginacao-dto.v1";

export interface IRegiao {
  id_regiao: number;
  nm_regiao: string;
  sg_regiao: string;
}

export interface IEstado {
  id_estado: number;
  nm_estado: string;
  sg_estado: string;
  id_regiao: number;
}

export interface IMunicipio {
  id_municipio: number;
  nm_municipio: string;
  id_estado: number;
}

export interface IDistrito {
  id_distrito: number;
  nm_distrito: string;
  id_municipio: number;
  in_municipio: boolean;
}

export interface IRegioesResponse extends IHealthResponse {
  dados: IRegiao[];
  paginacao: IPaginacao;
}

export interface IEstadosResponse extends IHealthResponse {
  dados: IEstado[];
  paginacao: IPaginacao;
}

export interface IMunicipiosResponse extends IHealthResponse {
  dados: IMunicipio[];
  paginacao: IPaginacao;
}

export interface IDistritosResponse extends IHealthResponse {
  dados: IDistrito[];
  paginacao: IPaginacao;
}

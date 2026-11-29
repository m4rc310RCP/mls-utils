import { Get, Query, Route, Tags } from "tsoa";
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

@Route("localidades")
@Tags("Localidades")
export class LocalidadesController extends MController {
  /** Lista os distritos. Pode filtrar por município. */
  @Get("/distritos")
  public async getDistritos(
    @Query() id_municipio?: number,
  ): Promise<IDistritosResponse> {
    const districts = await AppDataSource.getRepository(Distrito).find({
      where: id_municipio === undefined ? {} : { municipalityId: id_municipio },
      order: { id: "ASC" },
    });

    return this.buildResponse(
      200,
      {
        dados: districts.map((district) => ({
          id_distrito: district.id,
          nm_distrito: district.name,
          id_municipio: district.municipalityId,
          in_municipio: district.isMunicipalSeat,
        })),
      },
      "OK",
    );
  }

  /** Lista os municípios. Pode filtrar por estado. */
  @Get("/municipios")
  public async getMunicipios(
    @Query() id_estado?: number,
  ): Promise<IMunicipiosResponse> {
    const municipalities = await AppDataSource.getRepository(Municipio).find({
      where: id_estado === undefined ? {} : { stateId: id_estado },
      order: { id: "ASC" },
    });

    return this.buildResponse(
      200,
      {
        dados: municipalities.map((municipality) => ({
          id_municipio: municipality.id,
          nm_municipio: municipality.name,
          id_estado: municipality.stateId,
        })),
      },
      "OK",
    );
  }

  /** Lista os estados. Pode filtrar por região. */
  @Get("/estados")
  public async getEstados(
    @Query() id_regiao?: number,
  ): Promise<IEstadosResponse> {
    const states = await AppDataSource.getRepository(Estado).find({
      where: id_regiao === undefined ? {} : { regionId: id_regiao },
      order: { id: "ASC" },
    });

    return this.buildResponse(
      200,
      {
        dados: states.map((state) => ({
          id_estado: state.id,
          nm_estado: state.name,
          sg_estado: state.abbreviation,
          id_regiao: state.regionId,
        })),
      },
      "OK",
    );
  }

  /** Lista as regiões geográficas do Brasil. */
  @Get("/regioes")
  public async getRegioes(): Promise<IRegioesResponse> {
    const regions = await AppDataSource.getRepository(Regiao).find({
      order: { id: "ASC" },
    });

    return this.buildResponse(
      200,
      {
        dados: regions.map((region) => ({
          id_regiao: region.id,
          nm_regiao: region.name,
          sg_regiao: region.abbreviation,
        })),
      },
      "OK",
    );
  }
}

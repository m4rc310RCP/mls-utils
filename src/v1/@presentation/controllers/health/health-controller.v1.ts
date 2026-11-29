import { Get, Route, Tags } from "tsoa";
import { IHealthResponse } from "../../database/dtos/health-dto.v1";
import { MController } from "../defaults/default-controller.v1";

@Route("health")
@Tags("Health")
export class HealthController extends MController {
  /** Verifica se a aplicação está respondendo. */
  @Get("/")
  public getHealth(): IHealthResponse {
    return this.buildResponse(200, undefined, "OK");
  }
}

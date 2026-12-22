import { Controller, Get, VERSION_NEUTRAL } from "@nestjs/common"
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger"
import ApiStandardErrors from "@/common/decorators/api-standard-errors.decorator.js"
import type HealthStatus from "@/types/health/HealthStatus.types.js"
import { HealthStatusResponseDto } from "./dto/health-status-response.dto.js"
import { HealthService } from "./health.service.js"

@ApiTags("health")
@Controller({ path: "health", version: VERSION_NEUTRAL })
class HealthController {
    constructor(private readonly healthService: HealthService) {}

    @ApiOperation({ summary: "Informa se o serviço está no ar." })
    @ApiOkResponse({ type: HealthStatusResponseDto })
    @ApiStandardErrors()
    @Get()
    check(): HealthStatus {
        return this.healthService.check()
    }
}

export { HealthController }

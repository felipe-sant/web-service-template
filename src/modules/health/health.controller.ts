import { Controller, Get } from "@nestjs/common"
import type HealthStatus from "@/types/health/HealthStatus.types.js"
import { HealthService } from "./health.service.js"

@Controller("health")
class HealthController {
    constructor(private readonly healthService: HealthService) {}

    @Get()
    check(): HealthStatus {
        return this.healthService.check()
    }
}

export { HealthController }

import { Injectable } from "@nestjs/common"
import type HealthStatus from "@/types/health/HealthStatus.types.js"

@Injectable()
class HealthService {
    check(): HealthStatus {
        return { status: "ok" }
    }
}

export { HealthService }

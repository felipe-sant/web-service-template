import { ApiProperty } from "@nestjs/swagger"
import type HealthStatus from "@/types/health/HealthStatus.types.js"

class HealthStatusResponseDto implements HealthStatus {
    @ApiProperty({ example: "ok", enum: ["ok"], description: "Estado do serviço." })
    status!: "ok"
}

export { HealthStatusResponseDto }

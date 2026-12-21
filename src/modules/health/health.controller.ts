import { Controller, Get } from "@nestjs/common"

type HealthStatus = {
    status: "ok"
}

@Controller("health")
class HealthController {
    @Get()
    check(): HealthStatus {
        return { status: "ok" }
    }
}

export { HealthController }

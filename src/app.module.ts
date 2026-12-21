import { Module } from "@nestjs/common"
import { HealthModule } from "./modules/health/health.module.js"

@Module({
    imports: [HealthModule],
})
class AppModule {}

export { AppModule }

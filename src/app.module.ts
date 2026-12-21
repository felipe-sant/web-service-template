import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import validateEnvironment from "./config/validateEnvironment.js"
import { HealthModule } from "./modules/health/health.module.js"

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
        HealthModule,
    ],
})
class AppModule {}

export { AppModule }

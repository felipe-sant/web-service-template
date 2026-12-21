import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import validateEnvironment from "./config/validateEnvironment.js"
import { ExamplesModule } from "./modules/examples/examples.module.js"
import { HealthModule } from "./modules/health/health.module.js"

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
        HealthModule,
        ExamplesModule,
    ],
})
class AppModule {}

export { AppModule }

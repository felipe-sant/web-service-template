import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { PrismaModule } from "./common/database/prisma.module.js"
import validateEnvironment from "./config/validateEnvironment.js"
import { HealthModule } from "./modules/health/health.module.js"

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
        PrismaModule,
        HealthModule,
    ],
})
class AppModule {}

export { AppModule }

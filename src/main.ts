import { NestFactory } from "@nestjs/core"
import { ConfigService } from "@nestjs/config"
import { AppModule } from "./app.module.js"
import type EnvironmentVariables from "./config/EnvironmentVariables.js"

async function bootstrap(): Promise<void> {
    const app = await NestFactory.create(AppModule)
    const configService = app.get<ConfigService<EnvironmentVariables, true>>(ConfigService)
    await app.listen(configService.get("PORT", { infer: true }))
}

await bootstrap()

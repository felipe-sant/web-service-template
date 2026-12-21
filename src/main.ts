import { ConfigService } from "@nestjs/config"
import { NestFactory } from "@nestjs/core"
import configureApp from "./common/configureApp.js"
import { AppModule } from "./app.module.js"
import type EnvironmentVariables from "./config/EnvironmentVariables.js"

async function bootstrap(): Promise<void> {
    const app = await NestFactory.create(AppModule)
    configureApp(app)
    const configService = app.get<ConfigService<EnvironmentVariables, true>>(ConfigService)
    await app.listen(configService.get("PORT", { infer: true }))
}

await bootstrap()

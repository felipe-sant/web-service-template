import { ConfigService } from "@nestjs/config"
import { NestFactory } from "@nestjs/core"
import DEFAULT_LOG_LEVEL from "./config/defaultLogLevel.js"
import createLogger from "./common/createLogger.js"
import configureApp from "./common/configureApp.js"
import { AppModule } from "./app.module.js"
import type EnvironmentVariables from "./config/EnvironmentVariables.js"

async function bootstrap(): Promise<void> {
    const app = await NestFactory.create(AppModule, {
        logger: createLogger(DEFAULT_LOG_LEVEL),
        bufferLogs: true,
    })
    const configService = app.get<ConfigService<EnvironmentVariables, true>>(ConfigService)
    app.useLogger(createLogger(configService.get("LOG_LEVEL", { infer: true })))
    configureApp(app)
    await app.listen(configService.get("PORT", { infer: true }))
}

await bootstrap()

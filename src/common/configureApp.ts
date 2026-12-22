import type { INestApplication } from "@nestjs/common"
import { ValidationPipe } from "@nestjs/common"
import { HttpAdapterHost } from "@nestjs/core"
import helmet from "helmet"
import type AppOptions from "@/types/common/AppOptions.types.js"
import createRequestLogger from "./requestLogger.middleware.js"
import { AllExceptionsFilter } from "./all-exceptions.filter.js"
import createValidationException from "./createValidationException.js"

function configureApp(app: INestApplication, options: AppOptions = {}): void {
    app.use(createRequestLogger())
    app.use(helmet())
    app.enableCors({ origin: options.corsOrigins ?? [], credentials: false })
    app.enableShutdownHooks()
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            exceptionFactory: createValidationException,
        }),
    )
    app.useGlobalFilters(new AllExceptionsFilter(app.get(HttpAdapterHost)))
}

export default configureApp

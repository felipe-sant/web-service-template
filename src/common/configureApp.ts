import type { INestApplication } from "@nestjs/common"
import { ValidationPipe } from "@nestjs/common"
import { HttpAdapterHost } from "@nestjs/core"
import { AllExceptionsFilter } from "./all-exceptions.filter.js"
import createValidationException from "./createValidationException.js"

function configureApp(app: INestApplication): void {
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

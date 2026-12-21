import type { INestApplication } from "@nestjs/common"
import { ValidationPipe } from "@nestjs/common"

function configureApp(app: INestApplication): void {
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    )
}

export default configureApp

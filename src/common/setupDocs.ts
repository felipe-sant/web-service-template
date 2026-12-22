import type { INestApplication } from "@nestjs/common"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"

const DOCS_PATH = "docs"
const DOCS_JSON_PATH = "docs-json"
const DOCS_TITLE = "web-service-template"
const DOCS_DESCRIPTION = "Documentação da API gerada a partir do código."
const DOCS_VERSION = "1.0.0"

function setupDocs(app: INestApplication, enabled: boolean): void {
    if (!enabled) {
        return
    }
    const config = new DocumentBuilder()
        .setTitle(DOCS_TITLE)
        .setDescription(DOCS_DESCRIPTION)
        .setVersion(DOCS_VERSION)
        .build()
    const document = SwaggerModule.createDocument(app, config)
    SwaggerModule.setup(DOCS_PATH, app, document, { jsonDocumentUrl: DOCS_JSON_PATH })
}

export default setupDocs

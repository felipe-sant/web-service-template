import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterEach, describe, expect, it } from "vitest"
import configureApp from "@/common/configureApp.js"
import setupDocs from "@/common/setupDocs.js"
import NotesRepository from "@/modules/notes/notes.repository.js"
import { NotesModule } from "@/modules/notes/notes.module.js"
import { ExamplesModule } from "@/modules/examples/examples.module.js"
import { HealthModule } from "@/modules/health/health.module.js"
import InMemoryNotesRepository from "./support/InMemoryNotesRepository.js"

async function createApp(docsEnabled: boolean): Promise<INestApplication> {
    const testingModule = await Test.createTestingModule({
        imports: [HealthModule, ExamplesModule, NotesModule],
    })
        .overrideProvider(NotesRepository)
        .useValue(new InMemoryNotesRepository())
        .compile()
    const app = testingModule.createNestApplication()
    configureApp(app)
    setupDocs(app, docsEnabled)
    await app.init()
    return app
}

type OpenApiDocument = {
    openapi: string
    paths: Record<string, Record<string, { responses: Record<string, unknown> }>>
    components: { schemas: Record<string, { properties?: Record<string, unknown> }> }
}

describe("documentação ligada", () => {
    let app: INestApplication

    afterEach(async () => {
        await app.close()
    })

    it("serve a página interativa em /docs", async () => {
        app = await createApp(true)

        const response = await request(app.getHttpServer()).get("/docs")

        expect(response.status).toBe(200)
        expect(response.headers["content-type"]).toContain("text/html")
    })

    it("serve os arquivos da página localmente", async () => {
        app = await createApp(true)

        const page = await request(app.getHttpServer()).get("/docs")
        const script = await request(app.getHttpServer()).get("/docs/swagger-ui-bundle.js")

        expect(page.text).not.toMatch(/https?:\/\/[^"']*(unpkg|cdn|jsdelivr)/)
        expect(script.status).toBe(200)
    })

    it("serve o OpenAPI em /docs-json com as rotas esperadas", async () => {
        app = await createApp(true)

        const response = await request(app.getHttpServer()).get("/docs-json")
        const document: OpenApiDocument = response.body

        expect(response.status).toBe(200)
        expect(document.openapi).toMatch(/^3\./)
        expect(Object.keys(document.paths)).toHaveLength(5)
        expect(Object.keys(document.paths)).toEqual(
            expect.arrayContaining([
                "/api/v1/examples",
                "/api/v1/examples/{id}",
                "/api/v1/notes",
                "/api/v1/notes/{id}",
                "/health",
            ]),
        )
        expect(Object.keys(document.paths["/api/v1/examples"] ?? {})).toHaveLength(2)
        expect(Object.keys(document.paths["/api/v1/examples"] ?? {})).toEqual(
            expect.arrayContaining(["get", "post"]),
        )
    })

    it("documenta a rota de saúde com saída e erro inesperado", async () => {
        app = await createApp(true)

        const document: OpenApiDocument = (await request(app.getHttpServer()).get("/docs-json"))
            .body

        const responses = document.paths["/health"]?.get?.responses ?? {}
        expect(Object.keys(responses)).toEqual(expect.arrayContaining(["200", "500"]))
        expect(document.components.schemas.HealthStatusResponseDto?.properties).toHaveProperty(
            "status",
        )
    })

    it("documenta o POST de exemplo com entrada, saída e erros", async () => {
        app = await createApp(true)

        const document: OpenApiDocument = (await request(app.getHttpServer()).get("/docs-json"))
            .body

        const post = document.paths["/api/v1/examples"]?.post
        expect(Object.keys(post?.responses ?? {})).toEqual(
            expect.arrayContaining(["201", "400", "500"]),
        )
        expect(document.components.schemas.CreateExampleDto?.properties).toHaveProperty("name")
        expect(document.components.schemas.CreateExampleDto?.properties).toHaveProperty("quantity")
    })

    it("documenta o GET de listagem com 200, 400 e 500", async () => {
        app = await createApp(true)

        const document: OpenApiDocument = (await request(app.getHttpServer()).get("/docs-json"))
            .body

        const get = document.paths["/api/v1/examples"]?.get
        expect(Object.keys(get?.responses ?? {})).toEqual(
            expect.arrayContaining(["200", "400", "500"]),
        )
    })

    it("documenta o GET por id com parâmetro, 400 e 404", async () => {
        app = await createApp(true)

        const document: OpenApiDocument = (await request(app.getHttpServer()).get("/docs-json"))
            .body

        const get = document.paths["/api/v1/examples/{id}"]?.get
        expect(Object.keys(get?.responses ?? {})).toEqual(
            expect.arrayContaining(["200", "400", "404", "500"]),
        )
    })

    it("documenta as três rotas de notas com os erros e o esquema de saída sem updatedAt", async () => {
        app = await createApp(true)

        const document: OpenApiDocument = (await request(app.getHttpServer()).get("/docs-json"))
            .body

        const create = document.paths["/api/v1/notes"]?.post
        const list = document.paths["/api/v1/notes"]?.get
        const find = document.paths["/api/v1/notes/{id}"]?.get
        expect(Object.keys(create?.responses ?? {})).toEqual(
            expect.arrayContaining(["201", "400", "500"]),
        )
        expect(Object.keys(list?.responses ?? {})).toEqual(
            expect.arrayContaining(["200", "400", "500"]),
        )
        expect(Object.keys(find?.responses ?? {})).toEqual(
            expect.arrayContaining(["200", "400", "404", "500"]),
        )
        const output = document.components.schemas.NoteOutputDto?.properties ?? {}
        expect(Object.keys(output)).toHaveLength(4)
        expect(output).not.toHaveProperty("updatedAt")
        expect(output.id).toMatchObject({ format: "uuid" })
        expect(output.content).toMatchObject({ nullable: true })
        expect(output.createdAt).toMatchObject({ format: "date-time" })
        expect(document.components.schemas.NoteListDto?.properties).toHaveProperty("items")
    })

    it("documenta o formato padrão de erro, inclusive a lista de campos da validação", async () => {
        app = await createApp(true)

        const document: OpenApiDocument = (await request(app.getHttpServer()).get("/docs-json"))
            .body

        expect(Object.keys(document.components.schemas.ErrorResponseDto?.properties ?? {})).toEqual(
            ["statusCode", "message", "path"],
        )
        expect(document.components.schemas.ValidationErrorResponseDto?.properties).toHaveProperty(
            "errors",
        )
        expect(document.components.schemas.FieldErrorDto?.properties).toHaveProperty("field")
    })

    it("mantém a política estrita nas rotas da API e relaxa só em /docs", async () => {
        app = await createApp(true)

        const health = await request(app.getHttpServer()).get("/health")
        const docs = await request(app.getHttpServer()).get("/docs")

        expect(health.headers["content-security-policy"]).toContain("script-src 'self';")
        expect(health.headers["content-security-policy"]).toContain("upgrade-insecure-requests")
        expect(docs.headers["content-security-policy"]).toBeDefined()
        expect(docs.headers["content-security-policy"]).not.toContain("upgrade-insecure-requests")
        expect(docs.headers["x-content-type-options"]).toBe("nosniff")
    })
})

describe("política de segurança de conteúdo", () => {
    let app: INestApplication

    afterEach(async () => {
        await app.close()
    })

    it.each(["/docs", "/docs/swagger-ui.css", "/docs-json"])(
        "relaxa a política em %s",
        async (path) => {
            app = await createApp(true)

            const response = await request(app.getHttpServer()).get(path)

            expect(response.headers["content-security-policy"]).not.toContain(
                "upgrade-insecure-requests",
            )
        },
    )

    it.each(["/docsfoo", "/docs-outra", "/documentos"])(
        "mantém a política estrita em %s",
        async (path) => {
            app = await createApp(true)

            const response = await request(app.getHttpServer()).get(path)

            expect(response.headers["content-security-policy"]).toContain(
                "upgrade-insecure-requests",
            )
        },
    )
})

describe("documentação desligada", () => {
    let app: INestApplication

    afterEach(async () => {
        await app.close()
    })

    it.each(["/docs", "/docs-json"])("responde 404 no formato padrão em %s", async (path) => {
        app = await createApp(false)

        const response = await request(app.getHttpServer()).get(path)

        expect(response.status).toBe(404)
        expect(response.body).toEqual({
            statusCode: 404,
            message: "Rota não encontrada",
            path,
        })
    })
})

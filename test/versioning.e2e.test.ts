import { Controller, Get, Logger, Version } from "@nestjs/common"
import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import configureApp from "@/common/configureApp.js"
import setupDocs from "@/common/setupDocs.js"
import { ExamplesModule } from "@/modules/examples/examples.module.js"
import { HealthModule } from "@/modules/health/health.module.js"

const ALLOWED_ORIGIN = "https://app.exemplo.com"

@Controller("widgets")
class WidgetsController {
    @Get()
    listFirstVersion(): { version: string } {
        return { version: "v1" }
    }

    @Version("2")
    @Get()
    listSecondVersion(): { version: string } {
        return { version: "v2" }
    }

    @Get("only-v1")
    onlyFirstVersion(): { version: string } {
        return { version: "v1" }
    }
}

describe("prefixo e versão das rotas", () => {
    let app: INestApplication

    beforeEach(async () => {
        const testingModule = await Test.createTestingModule({
            imports: [HealthModule, ExamplesModule],
            controllers: [WidgetsController],
        }).compile()
        app = testingModule.createNestApplication()
        configureApp(app, { corsOrigins: [ALLOWED_ORIGIN] })
        setupDocs(app, true)
        await app.init()
    })

    afterEach(async () => {
        await app.close()
        vi.restoreAllMocks()
    })

    it("aceita a rota em /api/v1", async () => {
        const response = await request(app.getHttpServer()).get("/api/v1/examples/7")

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ id: 7 })
    })

    it.each(["/examples/7", "/api/examples/7", "/v1/examples/7", "/api/v2/examples/7"])(
        "recusa o endereço %s com Rota não encontrada no formato padrão",
        async (path) => {
            const response = await request(app.getHttpServer()).get(path)

            expect(response.status).toBe(404)
            expect(response.body).toEqual({
                statusCode: 404,
                message: "Rota não encontrada",
                path,
            })
        },
    )

    it("mantém a saúde em /health, sem prefixo nem versão", async () => {
        const response = await request(app.getHttpServer()).get("/health")

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ status: "ok" })
        expect((await request(app.getHttpServer()).get("/api/v1/health")).status).toBe(404)
    })

    it("mantém a documentação em /docs e /docs-json, sem prefixo", async () => {
        expect((await request(app.getHttpServer()).get("/docs")).status).toBe(200)
        expect((await request(app.getHttpServer()).get("/docs-json")).status).toBe(200)
        expect((await request(app.getHttpServer()).get("/api/v1/docs")).status).toBe(404)
    })

    it("mostra os endereços com prefixo e versão na documentação", async () => {
        const response = await request(app.getHttpServer()).get("/docs-json")

        expect(Object.keys(response.body.paths)).toEqual(
            expect.arrayContaining([
                "/api/v1/examples",
                "/api/v1/examples/{id}",
                "/health",
                "/api/v2/widgets",
            ]),
        )
        expect(Object.keys(response.body.paths)).not.toContain("/examples")
    })

    it("permite uma rota em v2 sem repetir as outras, que continuam na v1", async () => {
        const second = await request(app.getHttpServer()).get("/api/v2/widgets")
        const first = await request(app.getHttpServer()).get("/api/v1/widgets")
        const untouched = await request(app.getHttpServer()).get("/api/v1/widgets/only-v1")
        const missingInSecond = await request(app.getHttpServer()).get("/api/v2/widgets/only-v1")

        expect(second.body).toEqual({ version: "v2" })
        expect(first.body).toEqual({ version: "v1" })
        expect(untouched.status).toBe(200)
        expect(missingInSecond.status).toBe(404)
    })

    it("registra no log o caminho completo, com prefixo e versão", async () => {
        const logSpy = vi.spyOn(Logger.prototype, "log").mockImplementation(() => undefined)

        await request(app.getHttpServer()).get("/api/v1/examples/7?token=x")

        expect(logSpy.mock.calls).toContainEqual([
            expect.objectContaining({ method: "GET", path: "/api/v1/examples/7", statusCode: 200 }),
        ])
    })

    it("responde à pré-requisição de CORS na rota com prefixo", async () => {
        const response = await request(app.getHttpServer())
            .options("/api/v1/examples")
            .set("Origin", ALLOWED_ORIGIN)
            .set("Access-Control-Request-Method", "POST")

        expect(response.status).toBe(204)
        expect(response.headers["access-control-allow-origin"]).toBe(ALLOWED_ORIGIN)
    })
})

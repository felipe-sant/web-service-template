import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterEach, describe, expect, it } from "vitest"
import configureApp from "@/common/configureApp.js"
import { HealthModule } from "@/modules/health/health.module.js"

const ALLOWED_ORIGIN = "https://app.exemplo.com"
const OTHER_ORIGIN = "https://outro.exemplo.com"

async function createApp(corsOrigins?: string[]): Promise<INestApplication> {
    const testingModule = await Test.createTestingModule({ imports: [HealthModule] }).compile()
    const app = testingModule.createNestApplication()
    configureApp(app, corsOrigins === undefined ? undefined : { corsOrigins })
    await app.init()
    return app
}

describe("cabeçalhos de segurança", () => {
    let app: INestApplication

    afterEach(async () => {
        await app.close()
    })

    it("envia os cabeçalhos de segurança recomendados", async () => {
        app = await createApp()

        const response = await request(app.getHttpServer()).get("/health")

        expect(response.headers["x-content-type-options"]).toBe("nosniff")
        expect(response.headers["x-frame-options"]).toBe("SAMEORIGIN")
        expect(response.headers["strict-transport-security"]).toContain("max-age=")
        expect(response.headers["content-security-policy"]).toContain("default-src 'self'")
        expect(response.headers["referrer-policy"]).toBe("no-referrer")
        expect(response.headers["x-powered-by"]).toBeUndefined()
    })

    it("envia os cabeçalhos de segurança também nas respostas de erro", async () => {
        app = await createApp()

        const response = await request(app.getHttpServer()).get("/nao-existe")

        expect(response.status).toBe(404)
        expect(response.headers["x-content-type-options"]).toBe("nosniff")
    })
})

describe("CORS", () => {
    let app: INestApplication

    afterEach(async () => {
        await app.close()
    })

    it("libera uma origem configurada", async () => {
        app = await createApp([ALLOWED_ORIGIN])

        const response = await request(app.getHttpServer())
            .get("/health")
            .set("Origin", ALLOWED_ORIGIN)

        expect(response.headers["access-control-allow-origin"]).toBe(ALLOWED_ORIGIN)
        expect(response.headers["access-control-allow-credentials"]).toBeUndefined()
    })

    it("responde à pré-requisição de uma origem configurada", async () => {
        app = await createApp([ALLOWED_ORIGIN])

        const response = await request(app.getHttpServer())
            .options("/health")
            .set("Origin", ALLOWED_ORIGIN)
            .set("Access-Control-Request-Method", "GET")

        expect(response.status).toBe(204)
        expect(response.headers["access-control-allow-origin"]).toBe(ALLOWED_ORIGIN)
    })

    it("envia os cabeçalhos de segurança também na pré-requisição", async () => {
        app = await createApp([ALLOWED_ORIGIN])

        const response = await request(app.getHttpServer())
            .options("/health")
            .set("Origin", ALLOWED_ORIGIN)
            .set("Access-Control-Request-Method", "GET")

        expect(response.headers["x-content-type-options"]).toBe("nosniff")
    })

    it("não libera uma origem que não está na lista", async () => {
        app = await createApp([ALLOWED_ORIGIN])

        const response = await request(app.getHttpServer())
            .get("/health")
            .set("Origin", OTHER_ORIGIN)

        expect(response.status).toBe(200)
        expect(response.headers["access-control-allow-origin"]).toBeUndefined()
    })

    it("não libera nenhuma origem externa sem configuração", async () => {
        app = await createApp()

        const response = await request(app.getHttpServer())
            .get("/health")
            .set("Origin", ALLOWED_ORIGIN)

        expect(response.headers["access-control-allow-origin"]).toBeUndefined()
    })

    it("não libera nenhuma origem com a lista vazia", async () => {
        app = await createApp([])

        const response = await request(app.getHttpServer())
            .get("/health")
            .set("Origin", ALLOWED_ORIGIN)

        expect(response.headers["access-control-allow-origin"]).toBeUndefined()
    })
})

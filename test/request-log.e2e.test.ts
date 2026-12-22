import { Controller, Get, Logger, NotFoundException, Post } from "@nestjs/common"
import type { INestApplication } from "@nestjs/common"
import http from "node:http"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { MockInstance } from "vitest"
import configureApp from "@/common/configureApp.js"
import { ExamplesModule } from "@/modules/examples/examples.module.js"

@Controller("probe")
class ProbeController {
    @Get("missing")
    missing(): never {
        throw new NotFoundException("Não existe")
    }

    @Get("crash")
    crash(): never {
        throw new Error("falha-interna")
    }

    @Get("slow")
    async slow(): Promise<{ ok: true }> {
        await new Promise((resolve) => setTimeout(resolve, 200))
        return { ok: true }
    }

    @Post("login")
    login(): { ok: true } {
        return { ok: true }
    }
}

type LoggerCall = unknown[]

type LoggedRequest = {
    method: string
    path: string
    statusCode: number
    durationMs: number
}

function isRequestLogCall(call: LoggerCall): call is [LoggedRequest] {
    return typeof call[0] === "object"
}

function requestLines(spy: { mock: { calls: LoggerCall[] } }): LoggedRequest[] {
    return spy.mock.calls.filter(isRequestLogCall).map((call) => call[0])
}

describe("log de requisições", () => {
    let app: INestApplication
    let logSpy: MockInstance
    let warnSpy: MockInstance
    let errorSpy: MockInstance

    beforeEach(async () => {
        logSpy = vi.spyOn(Logger.prototype, "log").mockImplementation(() => undefined)
        warnSpy = vi.spyOn(Logger.prototype, "warn").mockImplementation(() => undefined)
        errorSpy = vi.spyOn(Logger.prototype, "error").mockImplementation(() => undefined)
        const testingModule = await Test.createTestingModule({
            imports: [ExamplesModule],
            controllers: [ProbeController],
        }).compile()
        app = testingModule.createNestApplication()
        configureApp(app)
        await app.init()
    })

    afterEach(async () => {
        await app.close()
        vi.restoreAllMocks()
    })

    it("registra método, caminho, código e tempo de uma requisição bem-sucedida", async () => {
        await request(app.getHttpServer()).get("/api/v1/examples/7")

        const [line] = requestLines(logSpy)
        expect(line).toEqual({
            method: "GET",
            path: "/api/v1/examples/7",
            statusCode: 200,
            durationMs: expect.any(Number),
        })
        expect(line?.durationMs).toBeGreaterThanOrEqual(0)
    })

    it("registra 4xx em nível warn", async () => {
        await request(app.getHttpServer()).get("/api/v1/probe/missing")

        expect(requestLines(warnSpy)).toEqual([
            expect.objectContaining({ path: "/api/v1/probe/missing", statusCode: 404 }),
        ])
        expect(requestLines(logSpy)).toEqual([])
    })

    it("registra rota inexistente em nível warn", async () => {
        await request(app.getHttpServer()).get("/nao-existe")

        expect(requestLines(warnSpy)).toEqual([expect.objectContaining({ statusCode: 404 })])
    })

    it("registra 5xx em nível error só com os campos da requisição, sem a pilha", async () => {
        await request(app.getHttpServer()).get("/api/v1/probe/crash")

        expect(errorSpy.mock.calls.filter(isRequestLogCall)).toEqual([
            [
                {
                    method: "GET",
                    path: "/api/v1/probe/crash",
                    statusCode: 500,
                    durationMs: expect.any(Number),
                },
            ],
        ])
        expect(requestLines(logSpy)).toEqual([])
    })

    it("registra uma única linha quando o cliente cancela a requisição", async () => {
        await app.listen(0)
        const baseUrl = await app.getUrl()

        const clientRequest = http.get(`${baseUrl}/api/v1/probe/slow`)
        clientRequest.on("error", () => undefined)
        await new Promise((resolve) => setTimeout(resolve, 50))
        clientRequest.destroy()
        await new Promise((resolve) => setTimeout(resolve, 400))

        const lines = [...requestLines(logSpy), ...requestLines(warnSpy), ...requestLines(errorSpy)]
        expect(lines).toEqual([
            {
                method: "GET",
                path: "/api/v1/probe/slow",
                statusCode: 499,
                durationMs: expect.any(Number),
            },
        ])
    })

    it("não registra corpo, cabeçalhos nem a consulta", async () => {
        await request(app.getHttpServer())
            .post("/api/v1/probe/login?token=segredo-na-url")
            .set("Authorization", "Bearer segredo-no-cabecalho")
            .send({ password: "segredo-no-corpo" })

        const everything = JSON.stringify([
            logSpy.mock.calls,
            warnSpy.mock.calls,
            errorSpy.mock.calls,
        ])
        expect(everything).not.toContain("segredo")
        expect(requestLines(logSpy)).toEqual([
            expect.objectContaining({ method: "POST", path: "/api/v1/probe/login" }),
        ])
    })

    it("registra a pré-requisição de CORS", async () => {
        const response = await request(app.getHttpServer())
            .options("/api/v1/examples")
            .set("Origin", "https://app.exemplo.com")
            .set("Access-Control-Request-Method", "POST")

        expect(response.status).toBe(204)
        expect(requestLines(logSpy)).toEqual([
            {
                method: "OPTIONS",
                path: "/api/v1/examples",
                statusCode: 204,
                durationMs: expect.any(Number),
            },
        ])
    })

    it("gera uma linha por requisição", async () => {
        await request(app.getHttpServer()).get("/api/v1/examples/1")
        await request(app.getHttpServer()).get("/api/v1/examples/2")

        expect(requestLines(logSpy)).toHaveLength(2)
    })
})

import { Controller, Get, Logger, NotFoundException, Post } from "@nestjs/common"
import type { INestApplication } from "@nestjs/common"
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
        await request(app.getHttpServer()).get("/examples/7")

        const [line] = requestLines(logSpy)
        expect(line).toEqual({
            method: "GET",
            path: "/examples/7",
            statusCode: 200,
            durationMs: expect.any(Number),
        })
        expect(line?.durationMs).toBeGreaterThanOrEqual(0)
    })

    it("registra 4xx em nível warn", async () => {
        await request(app.getHttpServer()).get("/probe/missing")

        expect(requestLines(warnSpy)).toEqual([
            expect.objectContaining({ path: "/probe/missing", statusCode: 404 }),
        ])
        expect(requestLines(logSpy)).toEqual([])
    })

    it("registra rota inexistente em nível warn", async () => {
        await request(app.getHttpServer()).get("/nao-existe")

        expect(requestLines(warnSpy)).toEqual([expect.objectContaining({ statusCode: 404 })])
    })

    it("registra 5xx em nível error sem a pilha na linha de requisição", async () => {
        await request(app.getHttpServer()).get("/probe/crash")

        const lines = requestLines(errorSpy)
        expect(lines).toEqual([expect.objectContaining({ path: "/probe/crash", statusCode: 500 })])
        expect(lines[0]).toStrictEqual({
            method: "GET",
            path: "/probe/crash",
            statusCode: 500,
            durationMs: expect.any(Number),
        })
        expect(requestLines(logSpy)).toEqual([])
    })

    it("não registra corpo, cabeçalhos nem a consulta", async () => {
        await request(app.getHttpServer())
            .post("/probe/login?token=segredo-na-url")
            .set("Authorization", "Bearer segredo-no-cabecalho")
            .send({ password: "segredo-no-corpo" })

        const everything = JSON.stringify([
            logSpy.mock.calls,
            warnSpy.mock.calls,
            errorSpy.mock.calls,
        ])
        expect(everything).not.toContain("segredo")
        expect(requestLines(logSpy)).toEqual([
            expect.objectContaining({ method: "POST", path: "/probe/login" }),
        ])
    })

    it("gera uma linha por requisição", async () => {
        await request(app.getHttpServer()).get("/examples/1")
        await request(app.getHttpServer()).get("/examples/2")

        expect(requestLines(logSpy)).toHaveLength(2)
    })
})

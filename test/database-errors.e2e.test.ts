import { Controller, Get, Inject, Logger } from "@nestjs/common"
import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { MockInstance } from "vitest"
import configureApp from "@/common/configureApp.js"
import createPrismaClient from "@/common/database/createPrismaClient.js"
import { Prisma, PrismaClient } from "@/generated/prisma/client.js"

const SECRET_PASSWORD = "senha-falsa-marcante"
const SECRET_TITLE = "titulo-secreto-do-registro"
const SECRET_CONTENT = "conteudo-secreto-do-registro"
const UNREACHABLE_URL = `postgresql://usuario:${SECRET_PASSWORD}@127.0.0.1:1/banco`
const CLIENT_VERSION = "7.10.1"

@Controller("database-failures")
class DatabaseFailuresController {
    constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

    @Get("unreachable")
    async unreachable(): Promise<unknown> {
        return this.prisma.$queryRaw`SELECT 1`
    }

    @Get("known")
    known(): never {
        throw new Prisma.PrismaClientKnownRequestError(
            `Invalid prisma.record.create() invocation: title: "${SECRET_TITLE}", content: "${SECRET_CONTENT}", url ${UNREACHABLE_URL}`,
            { code: "P2002", clientVersion: CLIENT_VERSION },
        )
    }

    @Get("validation")
    validation(): never {
        throw new Prisma.PrismaClientValidationError(
            `Invalid prisma.record.create() invocation: title: "${SECRET_TITLE}"`,
            { clientVersion: CLIENT_VERSION },
        )
    }

    @Get("plain")
    plain(): never {
        throw new Error(SECRET_TITLE)
    }
}

function loggedText(logError: MockInstance): string {
    return JSON.stringify(logError.mock.calls)
}

describe("erros do banco", () => {
    let app: INestApplication
    let logError: MockInstance
    let databaseClient: PrismaClient

    beforeEach(async () => {
        databaseClient = createPrismaClient(UNREACHABLE_URL)
        logError = vi.spyOn(Logger.prototype, "error").mockImplementation(() => undefined)
        const testingModule = await Test.createTestingModule({
            controllers: [DatabaseFailuresController],
            providers: [{ provide: PrismaClient, useValue: databaseClient }],
        }).compile()
        app = testingModule.createNestApplication()
        configureApp(app)
        await app.init()
    })

    afterEach(async () => {
        vi.restoreAllMocks()
        await app.close()
        await databaseClient.$disconnect()
    })

    it("responde 500 genérico sem a senha quando o banco não responde", async () => {
        const response = await request(app.getHttpServer()).get(
            "/api/v1/database-failures/unreachable",
        )

        expect(response.status).toBe(500)
        expect(response.body).toEqual({
            statusCode: 500,
            message: "Erro interno do servidor",
            path: "/api/v1/database-failures/unreachable",
        })
        expect(response.text).not.toContain(SECRET_PASSWORD)
        expect(loggedText(logError)).not.toContain(SECRET_PASSWORD)
        expect(loggedText(logError)).not.toContain("127.0.0.1:1")
    })

    it("não registra no log os dados da requisição nem a senha de um erro do Prisma", async () => {
        await request(app.getHttpServer()).get("/api/v1/database-failures/known")

        const logged = loggedText(logError)
        expect(logged).toContain("PrismaClientKnownRequestError")
        expect(logged).toContain("P2002")
        expect(logged).toContain("at ")
        expect(logged).not.toContain(SECRET_TITLE)
        expect(logged).not.toContain(SECRET_CONTENT)
        expect(logged).not.toContain(SECRET_PASSWORD)
    })

    it("não registra a mensagem de um erro de validação do Prisma", async () => {
        await request(app.getHttpServer()).get("/api/v1/database-failures/validation")

        const logged = loggedText(logError)
        expect(logged).toContain("PrismaClientValidationError")
        expect(logged).not.toContain(SECRET_TITLE)
    })

    it("continua registrando a pilha completa dos erros que não são do Prisma", async () => {
        await request(app.getHttpServer()).get("/api/v1/database-failures/plain")

        expect(loggedText(logError)).toContain(SECRET_TITLE)
    })
})

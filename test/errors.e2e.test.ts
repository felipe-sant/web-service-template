import {
    BadGatewayException,
    BadRequestException,
    ConflictException,
    Controller,
    ForbiddenException,
    Get,
    Logger,
    NotFoundException,
    UnauthorizedException,
} from "@nestjs/common"
import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { MockInstance } from "vitest"
import configureApp from "@/common/configureApp.js"
import { ExamplesModule } from "@/modules/examples/examples.module.js"

const SECRET_DETAIL = "senha-do-banco-123"

@Controller("failures")
class FailuresController {
    @Get("bad-request")
    badRequest(): never {
        throw new BadRequestException("Pedido malformado")
    }

    @Get("unauthorized")
    unauthorized(): never {
        throw new UnauthorizedException("Faça login")
    }

    @Get("forbidden")
    forbidden(): never {
        throw new ForbiddenException("Sem permissão")
    }

    @Get("not-found")
    notFound(): never {
        throw new NotFoundException("Recurso não existe")
    }

    @Get("conflict")
    conflict(): never {
        throw new ConflictException("Já existe")
    }

    @Get("bad-gateway")
    badGateway(): never {
        throw new BadGatewayException("falha no servico interno xyz")
    }

    @Get("with-syntax-cause")
    withSyntaxCause(): never {
        throw new BadRequestException("Data de nascimento inválida", {
            cause: new SyntaxError("x"),
        })
    }

    @Get("with-status-cause")
    withStatusCause(): never {
        throw new BadRequestException("CPF já usado no parceiro", {
            cause: { statusCode: 422 },
        })
    }

    @Get("unexpected")
    unexpected(): never {
        throw new Error(SECRET_DETAIL)
    }
}

function exceptionLogCalls(spy: MockInstance): unknown[][] {
    return spy.mock.calls.filter((call) => typeof call[0] === "string")
}

describe("erros padronizados", () => {
    let app: INestApplication

    beforeEach(async () => {
        const testingModule = await Test.createTestingModule({
            imports: [ExamplesModule],
            controllers: [FailuresController],
        }).compile()
        app = testingModule.createNestApplication()
        configureApp(app)
        await app.init()
    })

    afterEach(async () => {
        await app.close()
        vi.restoreAllMocks()
    })

    it.each([
        ["bad-request", 400, "Pedido malformado"],
        ["unauthorized", 401, "Faça login"],
        ["forbidden", 403, "Sem permissão"],
        ["not-found", 404, "Recurso não existe"],
        ["conflict", 409, "Já existe"],
    ])("responde no formato padrão para /failures/%s", async (route, statusCode, message) => {
        const response = await request(app.getHttpServer()).get(`/api/v1/failures/${route}?token=x`)

        expect(response.status).toBe(statusCode)
        expect(response.body).toEqual({ statusCode, message, path: `/api/v1/failures/${route}` })
    })

    it("responde 404 no formato padrão para rota inexistente", async () => {
        const response = await request(app.getHttpServer()).get("/nao-existe")

        expect(response.status).toBe(404)
        expect(response.body).toEqual({
            statusCode: 404,
            message: "Rota não encontrada",
            path: "/nao-existe",
        })
    })

    it("responde 404 no formato padrão para método não permitido", async () => {
        const response = await request(app.getHttpServer()).delete("/api/v1/examples")

        expect(response.status).toBe(404)
        expect(response.body).toEqual({
            statusCode: 404,
            message: "Rota não encontrada",
            path: "/api/v1/examples",
        })
    })

    it("responde 400 no formato padrão para JSON malformado", async () => {
        const response = await request(app.getHttpServer())
            .post("/api/v1/examples")
            .set("content-type", "application/json")
            .send("{ nome:")

        expect(response.status).toBe(400)
        expect(response.body).toEqual({
            statusCode: 400,
            message: "Corpo da requisição com JSON inválido",
            path: "/api/v1/examples",
        })
        expect(response.text).not.toContain("nome")
    })

    it("não repete a consulta na mensagem de rota inexistente", async () => {
        const response = await request(app.getHttpServer()).get("/nao-existe?token=abc")

        expect(response.status).toBe(404)
        expect(response.text).not.toContain("abc")
        expect(response.body.path).toBe("/nao-existe")
    })

    it("responde 413 com mensagem fixa em português para corpo grande demais", async () => {
        const response = await request(app.getHttpServer())
            .post("/api/v1/examples")
            .set("content-type", "application/json")
            .send(JSON.stringify({ name: "a".repeat(200_000), quantity: 1 }))

        expect(response.status).toBe(413)
        expect(response.body).toEqual({
            statusCode: 413,
            message: "Corpo da requisição grande demais",
            path: "/api/v1/examples",
        })
    })

    it("usa a mensagem genérica e registra no log em HttpException 5xx lançada pelo código", async () => {
        const logError = vi.spyOn(Logger.prototype, "error").mockImplementation(() => undefined)

        const response = await request(app.getHttpServer()).get("/api/v1/failures/bad-gateway")

        expect(response.status).toBe(502)
        expect(response.body).toEqual({
            statusCode: 502,
            message: "Erro interno do servidor",
            path: "/api/v1/failures/bad-gateway",
        })
        expect(exceptionLogCalls(logError)).toHaveLength(1)
    })

    it("lista os campos inválidos nos erros de validação", async () => {
        const response = await request(app.getHttpServer())
            .post("/api/v1/examples")
            .send({ name: "", quantity: 0, admin: true })

        expect(response.status).toBe(400)
        expect(response.body.statusCode).toBe(400)
        expect(response.body.path).toBe("/api/v1/examples")
        expect(typeof response.body.message).toBe("string")
        const fields = response.body.errors.map((error: { field: string }) => error.field)
        expect(fields).toEqual(expect.arrayContaining(["name", "quantity", "admin"]))
        for (const error of response.body.errors) {
            expect(typeof error.message).toBe("string")
        }
    })

    it("escreve as mensagens de validação em português", async () => {
        const response = await request(app.getHttpServer())
            .post("/api/v1/examples")
            .send({ name: " ", quantity: "2", admin: true })
        expect(response.body.message).toBe("Requisição inválida")
        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                { field: "name", message: "name não pode ter só espaços" },
                { field: "quantity", message: "quantity deve ser um número inteiro" },
                { field: "admin", message: "admin não é um campo permitido" },
            ]),
        )
    })

    it.each([
        ["/api/v1/examples/abc", "id", "id deve ser um número inteiro"],
        ["/api/v1/examples/0", "id", "id deve ser no mínimo 1"],
        ["/api/v1/examples?limit=101", "limit", "limit deve ser no máximo 100"],
    ])("escreve em português o erro de %s", async (url, field, message) => {
        const response = await request(app.getHttpServer()).get(url)

        expect(response.body.errors).toContainEqual({ field, message })
    })

    it("escreve em português os erros de tamanho do nome", async () => {
        const response = await request(app.getHttpServer())
            .post("/api/v1/examples")
            .send({ name: "a".repeat(101), quantity: 1 })

        expect(response.body.errors).toEqual([
            { field: "name", message: "name deve ter no máximo 100 caracteres" },
        ])
    })

    it("escreve em português o erro de campos ausentes", async () => {
        const response = await request(app.getHttpServer()).post("/api/v1/examples").send({})

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                { field: "name", message: "name não pode ser vazio" },
                { field: "name", message: "name deve ser um texto" },
                { field: "quantity", message: "quantity deve ser um número inteiro" },
            ]),
        )
    })

    it.each([
        ["with-syntax-cause", "Data de nascimento inválida"],
        ["with-status-cause", "CPF já usado no parceiro"],
    ])("mantém a mensagem de exceção do código que tem causa: %s", async (route, message) => {
        const response = await request(app.getHttpServer()).get(`/api/v1/failures/${route}`)

        expect(response.status).toBe(400)
        expect(response.body.message).toBe(message)
    })

    it("responde com mensagem fixa para URL com codificação inválida", async () => {
        const response = await request(app.getHttpServer()).get("/api/v1/examples/%E0%A4%A")

        expect(response.status).toBe(400)
        expect(response.body.message).toBe("Endereço da requisição inválido")
    })

    it("responde com mensagem fixa para corpo com tipo de conteúdo não suportado", async () => {
        const response = await request(app.getHttpServer())
            .post("/api/v1/examples")
            .set("content-type", "application/json; charset=invalid-charset")
            .send("{}")

        expect(response.status).toBeGreaterThanOrEqual(400)
        expect(response.status).toBeLessThan(500)
        expect(response.body.message).toBe("Requisição não pôde ser processada")
    })

    it("responde 500 sem detalhes internos nem pilha em erro inesperado", async () => {
        vi.spyOn(Logger.prototype, "error").mockImplementation(() => undefined)

        const response = await request(app.getHttpServer()).get("/api/v1/failures/unexpected")

        expect(response.status).toBe(500)
        expect(response.body).toEqual({
            statusCode: 500,
            message: "Erro interno do servidor",
            path: "/api/v1/failures/unexpected",
        })
        expect(response.text).not.toContain(SECRET_DETAIL)
        expect(response.text).not.toContain("at ")
    })

    it("registra o erro inesperado no log com a pilha e sem o corpo da requisição", async () => {
        const logError = vi.spyOn(Logger.prototype, "error").mockImplementation(() => undefined)

        await request(app.getHttpServer()).get("/api/v1/failures/unexpected").send({ senha: "x" })

        expect(exceptionLogCalls(logError)).toHaveLength(1)
        const [message, stack] = exceptionLogCalls(logError)[0] ?? []
        expect(message).toContain("GET /api/v1/failures/unexpected")
        expect(stack).toContain(SECRET_DETAIL)
        expect(String(message)).not.toContain("senha")
    })
})

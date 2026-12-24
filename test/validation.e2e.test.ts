import { Controller, Get, Param } from "@nestjs/common"
import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import configureApp from "@/common/configureApp.js"
import { SamplesController } from "./support/samples.controller.js"

function errorFields(body: { errors?: { field: string }[] }): string[] {
    return (body.errors ?? []).map((error) => error.field)
}

@Controller("conversions")
class ConversionsController {
    @Get(":id")
    describeType(@Param("id") id: number): { type: string } {
        return { type: typeof id }
    }
}

describe("validação global de entrada", () => {
    let app: INestApplication

    beforeEach(async () => {
        const testingModule = await Test.createTestingModule({
            controllers: [SamplesController, ConversionsController],
        }).compile()
        app = testingModule.createNestApplication()
        configureApp(app)
        await app.init()
    })

    afterEach(async () => {
        await app.close()
    })

    describe("POST /samples", () => {
        it("aceita um corpo válido", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/samples")
                .send({ name: "Caneta", quantity: 2 })

            expect(response.status).toBe(201)
            expect(response.body).toEqual({ name: "Caneta", quantity: 2 })
        })

        it("recusa campo que não está descrito no formato esperado", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/samples")
                .send({ name: "Caneta", quantity: 2, admin: true })

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("admin")
        })

        it("recusa corpo com campos inválidos e diz quais são", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/samples")
                .send({ name: "", quantity: 0 })

            expect(response.status).toBe(400)
            const fields = errorFields(response.body)
            expect(fields).toContain("name")
            expect(fields).toContain("quantity")
        })

        it("recusa corpo sem campos obrigatórios", async () => {
            const response = await request(app.getHttpServer()).post("/api/v1/samples").send({})

            expect(response.status).toBe(400)
            const fields = errorFields(response.body)
            expect(fields).toContain("name")
            expect(fields).toContain("quantity")
        })

        it.each([" ", "   ", "\t"])("recusa name só com espaços: %j", async (value) => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/samples")
                .send({ name: value, quantity: 1 })

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("name")
        })

        it("aceita name com 100 caracteres", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/samples")
                .send({ name: "a".repeat(100), quantity: 1 })

            expect(response.status).toBe(201)
        })

        it("recusa name com 101 caracteres", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/samples")
                .send({ name: "a".repeat(101), quantity: 1 })

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("name")
        })

        it("recusa número enviado como texto no corpo", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/samples")
                .send({ name: "Caneta", quantity: "2" })

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("quantity")
        })
    })

    describe("GET /samples/:id", () => {
        it("converte o parâmetro da URL para número", async () => {
            const response = await request(app.getHttpServer()).get("/api/v1/samples/42")

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ id: 42 })
        })

        it.each(["abc", "0", "-1", "1.5"])("recusa parâmetro inválido: %s", async (value) => {
            const response = await request(app.getHttpServer()).get(`/api/v1/samples/${value}`)

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("id")
        })
    })

    it("entrega à rota o parâmetro já convertido para o tipo declarado", async () => {
        const response = await request(app.getHttpServer()).get("/api/v1/conversions/42")

        expect(response.body).toEqual({ type: "number" })
    })

    describe("GET /samples com consulta", () => {
        it("converte a consulta para número e aplica o padrão", async () => {
            const response = await request(app.getHttpServer()).get("/api/v1/samples?limit=5")

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ limit: 5 })
        })

        it("usa o limite padrão quando a consulta não é enviada", async () => {
            const response = await request(app.getHttpServer()).get("/api/v1/samples")

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ limit: 10 })
        })

        it.each(["1", "100"])("aceita o limite %s", async (value) => {
            const response = await request(app.getHttpServer()).get(
                `/api/v1/samples?limit=${value}`,
            )

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ limit: Number(value) })
        })

        it.each(["0", "101", "abc"])("recusa o limite inválido %s", async (value) => {
            const response = await request(app.getHttpServer()).get(
                `/api/v1/samples?limit=${value}`,
            )

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("limit")
        })

        it("recusa parâmetro de consulta desconhecido", async () => {
            const response = await request(app.getHttpServer()).get("/api/v1/samples?page=1")

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("page")
        })
    })
})

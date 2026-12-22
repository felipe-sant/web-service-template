import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import configureApp from "@/common/configureApp.js"
import { ExamplesModule } from "@/modules/examples/examples.module.js"

function errorFields(body: { errors?: { field: string }[] }): string[] {
    return (body.errors ?? []).map((error) => error.field)
}

describe("validação global de entrada", () => {
    let app: INestApplication

    beforeEach(async () => {
        const testingModule = await Test.createTestingModule({
            imports: [ExamplesModule],
        }).compile()
        app = testingModule.createNestApplication()
        configureApp(app)
        await app.init()
    })

    afterEach(async () => {
        await app.close()
    })

    describe("POST /examples", () => {
        it("aceita um corpo válido", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/examples")
                .send({ name: "Caneta", quantity: 2 })

            expect(response.status).toBe(201)
            expect(response.body).toEqual({ name: "Caneta", quantity: 2 })
        })

        it("recusa campo que não está descrito no formato esperado", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/examples")
                .send({ name: "Caneta", quantity: 2, admin: true })

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("admin")
        })

        it("recusa corpo com campos inválidos e diz quais são", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/examples")
                .send({ name: "", quantity: 0 })

            expect(response.status).toBe(400)
            const fields = errorFields(response.body)
            expect(fields).toContain("name")
            expect(fields).toContain("quantity")
        })

        it("recusa corpo sem campos obrigatórios", async () => {
            const response = await request(app.getHttpServer()).post("/api/v1/examples").send({})

            expect(response.status).toBe(400)
            const fields = errorFields(response.body)
            expect(fields).toContain("name")
            expect(fields).toContain("quantity")
        })

        it.each([" ", "   ", "\t"])("recusa name só com espaços: %j", async (value) => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/examples")
                .send({ name: value, quantity: 1 })

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("name")
        })

        it("aceita name com 100 caracteres", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/examples")
                .send({ name: "a".repeat(100), quantity: 1 })

            expect(response.status).toBe(201)
        })

        it("recusa name com 101 caracteres", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/examples")
                .send({ name: "a".repeat(101), quantity: 1 })

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("name")
        })

        it("recusa número enviado como texto no corpo", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/examples")
                .send({ name: "Caneta", quantity: "2" })

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("quantity")
        })
    })

    describe("GET /examples/:id", () => {
        it("converte o parâmetro da URL para número", async () => {
            const response = await request(app.getHttpServer()).get("/api/v1/examples/42")

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ id: 42 })
        })

        it.each(["abc", "0", "-1", "1.5"])("recusa parâmetro inválido: %s", async (value) => {
            const response = await request(app.getHttpServer()).get(`/api/v1/examples/${value}`)

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("id")
        })
    })

    describe("GET /examples com consulta", () => {
        it("converte a consulta para número e aplica o padrão", async () => {
            const response = await request(app.getHttpServer()).get("/api/v1/examples?limit=5")

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ limit: 5 })
        })

        it("usa o limite padrão quando a consulta não é enviada", async () => {
            const response = await request(app.getHttpServer()).get("/api/v1/examples")

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ limit: 10 })
        })

        it.each(["1", "100"])("aceita o limite %s", async (value) => {
            const response = await request(app.getHttpServer()).get(
                `/api/v1/examples?limit=${value}`,
            )

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ limit: Number(value) })
        })

        it.each(["0", "101", "abc"])("recusa o limite inválido %s", async (value) => {
            const response = await request(app.getHttpServer()).get(
                `/api/v1/examples?limit=${value}`,
            )

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("limit")
        })

        it("recusa parâmetro de consulta desconhecido", async () => {
            const response = await request(app.getHttpServer()).get("/api/v1/examples?page=1")

            expect(response.status).toBe(400)
            expect(errorFields(response.body)).toContain("page")
        })
    })
})

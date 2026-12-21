import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import configureApp from "@/common/configureApp.js"
import { ExamplesModule } from "@/modules/examples/examples.module.js"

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
                .post("/examples")
                .send({ name: "Caneta", quantity: 2 })

            expect(response.status).toBe(201)
            expect(response.body).toEqual({ name: "Caneta", quantity: 2 })
        })

        it("recusa campo que não está descrito no formato esperado", async () => {
            const response = await request(app.getHttpServer())
                .post("/examples")
                .send({ name: "Caneta", quantity: 2, admin: true })

            expect(response.status).toBe(400)
            expect(JSON.stringify(response.body.message)).toContain("admin")
        })

        it("recusa corpo com campos inválidos e diz quais são", async () => {
            const response = await request(app.getHttpServer())
                .post("/examples")
                .send({ name: "", quantity: 0 })

            expect(response.status).toBe(400)
            const messages = JSON.stringify(response.body.message)
            expect(messages).toContain("name")
            expect(messages).toContain("quantity")
        })

        it("recusa corpo sem campos obrigatórios", async () => {
            const response = await request(app.getHttpServer()).post("/examples").send({})

            expect(response.status).toBe(400)
            const messages = JSON.stringify(response.body.message)
            expect(messages).toContain("name")
            expect(messages).toContain("quantity")
        })

        it("recusa número enviado como texto no corpo", async () => {
            const response = await request(app.getHttpServer())
                .post("/examples")
                .send({ name: "Caneta", quantity: "2" })

            expect(response.status).toBe(400)
            expect(JSON.stringify(response.body.message)).toContain("quantity")
        })
    })

    describe("GET /examples/:id", () => {
        it("converte o parâmetro da URL para número", async () => {
            const response = await request(app.getHttpServer()).get("/examples/42")

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ id: 42 })
        })

        it.each(["abc", "0", "-1", "1.5"])("recusa parâmetro inválido: %s", async (value) => {
            const response = await request(app.getHttpServer()).get(`/examples/${value}`)

            expect(response.status).toBe(400)
            expect(JSON.stringify(response.body.message)).toContain("id")
        })
    })

    describe("GET /examples com consulta", () => {
        it("converte a consulta para número e aplica o padrão", async () => {
            const response = await request(app.getHttpServer()).get("/examples?limit=5")

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ limit: 5 })
        })

        it("usa o limite padrão quando a consulta não é enviada", async () => {
            const response = await request(app.getHttpServer()).get("/examples")

            expect(response.body).toEqual({ limit: 10 })
        })

        it("recusa consulta inválida e parâmetro de consulta desconhecido", async () => {
            const invalid = await request(app.getHttpServer()).get("/examples?limit=abc")
            const unknown = await request(app.getHttpServer()).get("/examples?page=1")

            expect(invalid.status).toBe(400)
            expect(JSON.stringify(invalid.body.message)).toContain("limit")
            expect(unknown.status).toBe(400)
            expect(JSON.stringify(unknown.body.message)).toContain("page")
        })
    })
})

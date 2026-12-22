import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import configureApp from "@/common/configureApp.js"
import NotesRepository from "@/modules/notes/notes.repository.js"
import { NotesModule } from "@/modules/notes/notes.module.js"
import InMemoryNotesRepository from "./support/InMemoryNotesRepository.js"

const PAUSE_BETWEEN_CREATIONS_MS = 5
const NOTE_FIELDS = ["content", "createdAt", "id", "title"]
const UNKNOWN_ID = "3f1c2a54-9d7e-4b6a-8c1d-5e2f7a9b0c13"
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

type ErrorBody = {
    statusCode: number
    message: string
    path: string
    errors?: { field: string; message: string }[]
}

function fieldsOf(body: ErrorBody): string[] {
    return (body.errors ?? []).map((error) => error.field)
}

function keysOf(body: object): string[] {
    return Object.keys(body)
}

async function createNotes(repository: InMemoryNotesRepository, count: number): Promise<void> {
    for (let index = 1; index <= count; index += 1) {
        await repository.create({ title: `Nota ${index}`, content: null })
        await new Promise((resolve) => setTimeout(resolve, PAUSE_BETWEEN_CREATIONS_MS))
    }
}

describe("rotas de notas", () => {
    let app: INestApplication
    let repository: InMemoryNotesRepository

    beforeEach(async () => {
        repository = new InMemoryNotesRepository()
        const testingModule = await Test.createTestingModule({ imports: [NotesModule] })
            .overrideProvider(NotesRepository)
            .useValue(repository)
            .compile()
        app = testingModule.createNestApplication()
        configureApp(app)
        await app.init()
    })

    afterEach(async () => {
        await app.close()
    })

    async function countStoredNotes(): Promise<number> {
        return (await repository.list({ limit: 100, offset: 0 })).length
    }

    describe("POST /api/v1/notes", () => {
        it("cria uma nota e responde só com id, title, content e createdAt", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/notes")
                .send({ title: "Compras", content: "leite" })

            expect(response.status).toBe(201)
            expect(keysOf(response.body)).toHaveLength(4)
            expect(keysOf(response.body)).toEqual(expect.arrayContaining(NOTE_FIELDS))
            expect(response.body.id).toMatch(UUID_PATTERN)
            expect(response.body.title).toBe("Compras")
            expect(response.body.content).toBe("leite")
            expect(new Date(response.body.createdAt).toISOString()).toBe(response.body.createdAt)
        })

        it("grava o título exatamente como foi enviado, sem cortar espaços", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/notes")
                .send({ title: "  com espaços  " })

            expect(response.body.title).toBe("  com espaços  ")
        })

        it.each([
            ["sem conteúdo", { title: "Nota" }],
            ["com conteúdo nulo", { title: "Nota", content: null }],
        ])("responde com conteúdo nulo %s", async (_name, body) => {
            const response = await request(app.getHttpServer()).post("/api/v1/notes").send(body)

            expect(response.status).toBe(201)
            expect(response.body.content).toBeNull()
        })

        it.each([
            ["título de 1 caractere", { title: "a" }],
            ["título de 120 caracteres", { title: "a".repeat(120) }],
            ["conteúdo de 2000 caracteres", { title: "Nota", content: "a".repeat(2000) }],
        ])("aceita %s", async (_name, body) => {
            const response = await request(app.getHttpServer()).post("/api/v1/notes").send(body)

            expect(response.status).toBe(201)
        })

        it.each([
            ["título vazio", { title: "" }, "title"],
            ["título só de espaços", { title: "   " }, "title"],
            ["título com 121 caracteres", { title: "a".repeat(121) }, "title"],
            ["sem título", {}, "title"],
            ["título que não é texto", { title: 5 }, "title"],
            ["conteúdo vazio", { title: "Nota", content: "" }, "content"],
            ["conteúdo só de espaços", { title: "Nota", content: "  " }, "content"],
            ["conteúdo que não é texto", { title: "Nota", content: 9 }, "content"],
            [
                "conteúdo de 2001 caracteres",
                { title: "Nota", content: "a".repeat(2001) },
                "content",
            ],
            ["campo a mais", { title: "Nota", admin: true }, "admin"],
        ])("recusa %s com 400 e não grava nada", async (_name, body, field) => {
            const response = await request(app.getHttpServer()).post("/api/v1/notes").send(body)

            expect(response.status).toBe(400)
            expect(fieldsOf(response.body)).toContain(field)
            for (const error of response.body.errors) {
                expect(error.message).toMatch(/\S+ (deve|não)/)
            }
            expect(await countStoredNotes()).toBe(0)
        })
    })

    describe("GET /api/v1/notes/:id", () => {
        it("busca uma nota que existe com os mesmos quatro campos", async () => {
            const created = await request(app.getHttpServer())
                .post("/api/v1/notes")
                .send({ title: "Nota", content: "texto" })

            const response = await request(app.getHttpServer()).get(
                `/api/v1/notes/${created.body.id}`,
            )

            expect(response.status).toBe(200)
            expect(response.body).toEqual(created.body)
            expect(keysOf(response.body)).toHaveLength(4)
            expect(response.body).not.toHaveProperty("updatedAt")
        })

        it("responde 404 no formato padrão para um UUID que não existe", async () => {
            const response = await request(app.getHttpServer()).get(`/api/v1/notes/${UNKNOWN_ID}`)

            expect(response.status).toBe(404)
            expect(response.body).toEqual({
                statusCode: 404,
                message: "Nota não encontrada",
                path: `/api/v1/notes/${UNKNOWN_ID}`,
            })
        })

        it.each(["abc", "1"])("responde 400 apontando o id para %s", async (id) => {
            const response = await request(app.getHttpServer()).get(`/api/v1/notes/${id}`)

            expect(response.status).toBe(400)
            expect(response.body.errors).toEqual([
                { field: "id", message: "id deve ser um UUID válido" },
            ])
        })
    })

    describe("GET /api/v1/notes", () => {
        it("lista vazia quando não há notas", async () => {
            const response = await request(app.getHttpServer()).get("/api/v1/notes")

            expect(response.status).toBe(200)
            expect(response.body).toEqual({ items: [], limit: 10, offset: 0 })
        })

        it("lista até 10 notas por padrão, com os quatro campos", async () => {
            await createNotes(repository, 12)

            const response = await request(app.getHttpServer()).get("/api/v1/notes")

            expect(response.status).toBe(200)
            expect(response.body.items).toHaveLength(10)
            expect(response.body.limit).toBe(10)
            expect(response.body.offset).toBe(0)
            for (const item of response.body.items) {
                expect(keysOf(item)).toHaveLength(4)
                expect(keysOf(item)).toEqual(expect.arrayContaining(NOTE_FIELDS))
            }
        })

        it("lista das mais novas para as mais antigas", async () => {
            await repository.create({ title: "Antiga", content: null })
            await new Promise((resolve) => setTimeout(resolve, 5))
            await repository.create({ title: "Nova", content: null })

            const response = await request(app.getHttpServer()).get("/api/v1/notes")

            expect(response.body.items.map((item: { title: string }) => item.title)).toEqual([
                "Nova",
                "Antiga",
            ])
        })

        it("pula offset notas e traz no máximo limit", async () => {
            await createNotes(repository, 5)

            const response = await request(app.getHttpServer()).get(
                "/api/v1/notes?limit=2&offset=1",
            )

            expect(response.body.items.map((item: { title: string }) => item.title)).toEqual([
                "Nota 4",
                "Nota 3",
            ])
            expect(response.body.limit).toBe(2)
            expect(response.body.offset).toBe(1)
        })

        it.each(["limit=1", "limit=100", "offset=0", "offset=2147483647"])(
            "aceita %s",
            async (query) => {
                const response = await request(app.getHttpServer()).get(`/api/v1/notes?${query}`)

                expect(response.status).toBe(200)
            },
        )

        it("devolve lista vazia quando o offset passa do total", async () => {
            await createNotes(repository, 3)

            const response = await request(app.getHttpServer()).get("/api/v1/notes?offset=50")

            expect(response.body.items).toEqual([])
        })

        it.each([
            ["limit=0", "limit"],
            ["limit=101", "limit"],
            ["limit=abc", "limit"],
            ["limit=1.5", "limit"],
            ["offset=-1", "offset"],
            ["offset=abc", "offset"],
            ["offset=1.5", "offset"],
            ["offset=2147483648", "offset"],
            ["page=1", "page"],
        ])("recusa %s com 400 apontando o campo", async (query, field) => {
            const response = await request(app.getHttpServer()).get(`/api/v1/notes?${query}`)

            expect(response.status).toBe(400)
            expect(fieldsOf(response.body)).toContain(field)
        })
    })

    describe("sem o prefixo /api/v1", () => {
        it.each(["/notes", `/notes/${UNKNOWN_ID}`])(
            "responde 404 no formato padrão em %s",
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
    })
})

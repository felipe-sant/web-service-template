import { NotFoundException } from "@nestjs/common"
import { describe, expect, it } from "vitest"
import InMemoryNotesRepository from "@test/support/InMemoryNotesRepository.js"
import { NotesService } from "./notes.service.js"

function createService(): { service: NotesService; repository: InMemoryNotesRepository } {
    const repository = new InMemoryNotesRepository()
    return { service: new NotesService(repository), repository }
}

describe("NotesService", () => {
    it("cria a nota e devolve só id, title, content e createdAt", async () => {
        const { service } = createService()

        const output = await service.create({ title: "  Compras  ", content: "leite" })

        expect(Object.keys(output)).toHaveLength(4)
        expect(Object.keys(output)).toEqual(
            expect.arrayContaining(["content", "createdAt", "id", "title"]),
        )
        expect(output.title).toBe("  Compras  ")
        expect(output.content).toBe("leite")
        expect(output.id).toMatch(/^[0-9a-f-]{36}$/)
        expect(new Date(output.createdAt).toISOString()).toBe(output.createdAt)
    })

    it("grava content nulo quando não foi enviado", async () => {
        const { service } = createService()

        const output = await service.create({ title: "Sem conteúdo" })

        expect(output.content).toBeNull()
    })

    it("grava content nulo quando foi enviado como nulo", async () => {
        const { service } = createService()

        const output = await service.create({ title: "Nulo", content: null })

        expect(output.content).toBeNull()
    })

    it("não devolve updatedAt na saída", async () => {
        const { service } = createService()
        const created = await service.create({ title: "Nota" })

        const found = await service.find(created.id)

        expect(found).not.toHaveProperty("updatedAt")
        expect(Object.keys(found)).toHaveLength(4)
        expect(Object.keys(found)).toEqual(
            expect.arrayContaining(["content", "createdAt", "id", "title"]),
        )
    })

    it("busca uma nota que existe", async () => {
        const { service } = createService()
        const created = await service.create({ title: "Nota", content: "texto" })

        expect(await service.find(created.id)).toEqual(created)
    })

    it("lança 404 com Nota não encontrada quando a nota não existe", async () => {
        const { service } = createService()

        const attempt = service.find("3f1c2a54-9d7e-4b6a-8c1d-5e2f7a9b0c13")

        await expect(attempt).rejects.toThrow(NotFoundException)
        await expect(attempt).rejects.toThrow("Nota não encontrada")
    })

    it("lista com os campos de saída, o limit e o offset usados", async () => {
        const { service } = createService()
        await service.create({ title: "Primeira" })
        await service.create({ title: "Segunda", content: "x" })

        const list = await service.list({ limit: 10, offset: 0 })

        expect(list.limit).toBe(10)
        expect(list.offset).toBe(0)
        expect(list.items).toHaveLength(2)
        for (const item of list.items) {
            expect(Object.keys(item)).toHaveLength(4)
            expect(Object.keys(item)).toEqual(
                expect.arrayContaining(["content", "createdAt", "id", "title"]),
            )
        }
    })

    it("lista vazia quando não há notas", async () => {
        const { service } = createService()

        expect(await service.list({ limit: 10, offset: 0 })).toEqual({
            items: [],
            limit: 10,
            offset: 0,
        })
    })

    it("repassa limit e offset ao repositório", async () => {
        const { service, repository } = createService()
        for (const title of ["a", "b", "c"]) {
            await repository.create({ title, content: null })
        }

        const list = await service.list({ limit: 1, offset: 2 })

        expect(list.items).toHaveLength(1)
        expect(list.limit).toBe(1)
        expect(list.offset).toBe(2)
    })
})

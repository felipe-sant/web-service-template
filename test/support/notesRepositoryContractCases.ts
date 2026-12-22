import { afterEach, describe, expect, it } from "vitest"
import type NotesRepository from "@/modules/notes/notes.repository.js"
import type RepositoryUnderTest from "./RepositoryUnderTest.types.js"

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const UNKNOWN_ID = "00000000-0000-4000-8000-000000000000"
const PAUSE_BETWEEN_CREATIONS_MS = 5

function pause(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, PAUSE_BETWEEN_CREATIONS_MS))
}

async function createNotes(repository: NotesRepository, titles: string[]): Promise<void> {
    for (const title of titles) {
        await repository.create({ title, content: null })
        await pause()
    }
}

const SAME_MOMENT = new Date("2026-01-01T12:00:00.000Z")
const TIE_BREAK_IDS = [
    "00000000-0000-4000-8000-000000000001",
    "00000000-0000-4000-8000-000000000003",
    "00000000-0000-4000-8000-000000000002",
]

function describeNotesRepositoryContract(
    name: string,
    createRepository: () => Promise<RepositoryUnderTest>,
): void {
    describe(name, () => {
        let current: RepositoryUnderTest | undefined

        async function openRepository(): Promise<NotesRepository> {
            current = await createRepository()
            return current.repository
        }

        async function insertAtSameMoment(ids: string[]): Promise<void> {
            for (const id of ids) {
                await current?.insertNote({ id, title: id, createdAt: SAME_MOMENT })
            }
        }

        afterEach(async () => {
            await current?.close()
            current = undefined
        })

        it("cria a nota e devolve os campos com id UUID e datas", async () => {
            const repository = await openRepository()

            const note = await repository.create({ title: "Título", content: "Conteúdo" })

            expect(note.id).toMatch(UUID_PATTERN)
            expect(note.title).toBe("Título")
            expect(note.content).toBe("Conteúdo")
            expect(note.createdAt).toBeInstanceOf(Date)
            expect(note.updatedAt).toBeInstanceOf(Date)
        })

        it("guarda o conteúdo nulo como nulo", async () => {
            const repository = await openRepository()

            const note = await repository.create({ title: "Sem conteúdo", content: null })

            expect(note.content).toBeNull()
        })

        it("encontra uma nota que existe pelo id", async () => {
            const repository = await openRepository()
            const created = await repository.create({ title: "Achar", content: "texto" })

            const found = await repository.findById(created.id)

            expect(found).toEqual(created)
        })

        it("devolve null ao buscar uma nota que não existe", async () => {
            const repository = await openRepository()

            expect(await repository.findById(UNKNOWN_ID)).toBeNull()
        })

        it("devolve lista vazia quando não há notas", async () => {
            const repository = await openRepository()

            expect(await repository.list({ limit: 10, offset: 0 })).toEqual([])
        })

        it("lista as notas das mais novas para as mais antigas", async () => {
            const repository = await openRepository()
            await createNotes(repository, ["primeira", "segunda", "terceira"])

            const notes = await repository.list({ limit: 10, offset: 0 })

            expect(notes.map((note) => note.title)).toEqual(["terceira", "segunda", "primeira"])
        })

        it("respeita o limit da lista", async () => {
            const repository = await openRepository()
            await createNotes(repository, ["primeira", "segunda", "terceira"])

            const notes = await repository.list({ limit: 2, offset: 0 })

            expect(notes.map((note) => note.title)).toEqual(["terceira", "segunda"])
        })

        it("pula as primeiras notas conforme o offset", async () => {
            const repository = await openRepository()
            await createNotes(repository, ["primeira", "segunda", "terceira"])

            const notes = await repository.list({ limit: 10, offset: 1 })

            expect(notes.map((note) => note.title)).toEqual(["segunda", "primeira"])
        })

        it("desempata pelo id, do maior para o menor, quando as notas têm o mesmo createdAt", async () => {
            const repository = await openRepository()
            await insertAtSameMoment(TIE_BREAK_IDS)

            const notes = await repository.list({ limit: 10, offset: 0 })

            expect(notes.map((note) => note.id)).toEqual([
                "00000000-0000-4000-8000-000000000003",
                "00000000-0000-4000-8000-000000000002",
                "00000000-0000-4000-8000-000000000001",
            ])
        })

        it("mantém a ordem do desempate ao paginar", async () => {
            const repository = await openRepository()
            await insertAtSameMoment(TIE_BREAK_IDS)

            const firstPage = await repository.list({ limit: 1, offset: 0 })
            const lastPage = await repository.list({ limit: 1, offset: 2 })

            expect(firstPage.map((note) => note.id)).toEqual([
                "00000000-0000-4000-8000-000000000003",
            ])
            expect(lastPage.map((note) => note.id)).toEqual([
                "00000000-0000-4000-8000-000000000001",
            ])
        })

        it("devolve lista vazia quando o offset passa do total", async () => {
            const repository = await openRepository()
            await createNotes(repository, ["primeira", "segunda"])

            expect(await repository.list({ limit: 10, offset: 5 })).toEqual([])
        })
    })
}

export default describeNotesRepositoryContract

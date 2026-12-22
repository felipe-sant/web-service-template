import { afterEach, describe, expect, it } from "vitest"
import createTestDatabase from "@/../test/support/createTestDatabase.js"
import describeNotesRepositoryContract from "@/../test/support/notesRepositoryContractCases.js"
import type TestDatabase from "@/../test/support/TestDatabase.types.js"
import { PrismaNotesRepository } from "./prisma-notes.repository.js"

const SAME_MOMENT = new Date("2026-01-01T12:00:00.000Z")

describeNotesRepositoryContract("PrismaNotesRepository", async () => {
    const database = await createTestDatabase()
    return { repository: new PrismaNotesRepository(database.prisma), close: database.close }
})

describe("PrismaNotesRepository com notas criadas no mesmo instante", () => {
    let database: TestDatabase | undefined

    afterEach(async () => {
        await database?.close()
    })

    it("desempata a lista pelo id, do maior para o menor", async () => {
        database = await createTestDatabase()
        const repository = new PrismaNotesRepository(database.prisma)
        const ids = [
            "00000000-0000-4000-8000-000000000001",
            "00000000-0000-4000-8000-000000000003",
            "00000000-0000-4000-8000-000000000002",
        ]
        for (const id of ids) {
            await database.prisma.note.create({
                data: { id, title: id, createdAt: SAME_MOMENT },
            })
        }

        const notes = await repository.list({ limit: 10, offset: 0 })

        expect(notes.map((note) => note.id)).toEqual([
            "00000000-0000-4000-8000-000000000003",
            "00000000-0000-4000-8000-000000000002",
            "00000000-0000-4000-8000-000000000001",
        ])
    })
})

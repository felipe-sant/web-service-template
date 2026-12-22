import createTestDatabase from "@test/support/createTestDatabase.js"
import describeNotesRepositoryContract from "@test/support/notesRepositoryContractCases.js"
import { PrismaNotesRepository } from "./prisma-notes.repository.js"

describeNotesRepositoryContract("PrismaNotesRepository", async () => {
    const database = await createTestDatabase()
    return {
        repository: new PrismaNotesRepository(database.prisma),
        insertNote: async (seed) => {
            await database.prisma.note.create({ data: seed })
        },
        close: database.close,
    }
})

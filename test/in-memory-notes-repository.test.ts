import InMemoryNotesRepository from "./support/InMemoryNotesRepository.js"
import describeNotesRepositoryContract from "./support/notesRepositoryContractCases.js"

describeNotesRepositoryContract("InMemoryNotesRepository", async () => {
    const repository = new InMemoryNotesRepository()
    return {
        repository,
        insertNote: async (seed) => repository.insertAt(seed),
        close: async () => undefined,
    }
})

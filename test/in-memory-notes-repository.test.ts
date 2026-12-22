import InMemoryNotesRepository from "./support/InMemoryNotesRepository.js"
import describeNotesRepositoryContract from "./support/notesRepositoryContractCases.js"

describeNotesRepositoryContract("InMemoryNotesRepository", async () => ({
    repository: new InMemoryNotesRepository(),
    close: async () => undefined,
}))

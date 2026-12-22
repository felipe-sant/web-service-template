import type NotesRepository from "@/modules/notes/notes.repository.js"
import type NoteSeed from "./NoteSeed.types.js"

type RepositoryUnderTest = {
    repository: NotesRepository
    insertNote: (seed: NoteSeed) => Promise<void>
    close: () => Promise<void>
}

export default RepositoryUnderTest

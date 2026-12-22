import type NotesRepository from "@/modules/notes/notes.repository.js"

type RepositoryUnderTest = {
    repository: NotesRepository
    close: () => Promise<void>
}

export default RepositoryUnderTest

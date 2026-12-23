import { randomUUID } from "node:crypto"
import NotesRepository from "@/modules/notes/notes.repository.js"
import type NewNote from "@/types/notes/NewNote.types.js"
import type Note from "@/types/notes/Note.types.js"
import type NoteSeed from "./NoteSeed.types.js"
import type NoteListOptions from "@/types/notes/NoteListOptions.types.js"

function comesBefore(candidate: Note, other: Note): boolean {
    const difference = candidate.createdAt.getTime() - other.createdAt.getTime()
    return difference > 0 || (difference === 0 && candidate.id > other.id)
}

class InMemoryNotesRepository extends NotesRepository {
    private readonly notesNewestFirst: Note[] = []

    async create(note: NewNote): Promise<Note> {
        const now = new Date()
        return this.store({
            id: randomUUID(),
            title: note.title,
            content: note.content,
            createdAt: now,
            updatedAt: now,
        })
    }

    async insertAt(seed: NoteSeed): Promise<void> {
        this.store({
            id: seed.id,
            title: seed.title,
            content: null,
            createdAt: seed.createdAt,
            updatedAt: seed.createdAt,
        })
    }

    async findById(id: string): Promise<Note | null> {
        return this.notesNewestFirst.find((note) => note.id === id) ?? null
    }

    async list(options: NoteListOptions): Promise<Note[]> {
        return this.notesNewestFirst.slice(options.offset, options.offset + options.limit)
    }

    private store(note: Note): Note {
        const position = this.notesNewestFirst.findIndex((existing) => comesBefore(note, existing))
        this.notesNewestFirst.splice(
            position === -1 ? this.notesNewestFirst.length : position,
            0,
            note,
        )
        return note
    }
}

export default InMemoryNotesRepository

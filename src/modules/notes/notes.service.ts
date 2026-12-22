import { Injectable, NotFoundException } from "@nestjs/common"
import type CreateNoteInput from "@/types/notes/CreateNoteInput.types.js"
import type Note from "@/types/notes/Note.types.js"
import type NoteList from "@/types/notes/NoteList.types.js"
import type NoteListOptions from "@/types/notes/NoteListOptions.types.js"
import type NoteOutput from "@/types/notes/NoteOutput.types.js"
import NotesRepository from "./notes.repository.js"

const NOTE_NOT_FOUND_MESSAGE = "Nota não encontrada"

function toNoteOutput(note: Note): NoteOutput {
    return {
        id: note.id,
        title: note.title,
        content: note.content,
        createdAt: note.createdAt.toISOString(),
    }
}

@Injectable()
class NotesService {
    constructor(private readonly notesRepository: NotesRepository) {}

    async create(input: CreateNoteInput): Promise<NoteOutput> {
        const note = await this.notesRepository.create({
            title: input.title,
            content: input.content ?? null,
        })
        return toNoteOutput(note)
    }

    async find(id: string): Promise<NoteOutput> {
        const note = await this.notesRepository.findById(id)
        if (note === null) {
            throw new NotFoundException(NOTE_NOT_FOUND_MESSAGE)
        }
        return toNoteOutput(note)
    }

    async list(options: NoteListOptions): Promise<NoteList> {
        const notes = await this.notesRepository.list(options)
        return { items: notes.map(toNoteOutput), limit: options.limit, offset: options.offset }
    }
}

export { NotesService }

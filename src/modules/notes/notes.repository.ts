import type NewNote from "@/types/notes/NewNote.types.js"
import type Note from "@/types/notes/Note.types.js"
import type NoteListOptions from "@/types/notes/NoteListOptions.types.js"

abstract class NotesRepository {
    abstract create(note: NewNote): Promise<Note>
    abstract findById(id: string): Promise<Note | null>
    abstract list(options: NoteListOptions): Promise<Note[]>
}

export default NotesRepository

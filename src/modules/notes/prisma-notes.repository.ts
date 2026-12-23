import { Injectable } from "@nestjs/common"
import { PrismaClient } from "@/generated/prisma/client.js"
import type NewNote from "@/types/notes/NewNote.types.js"
import type Note from "@/types/notes/Note.types.js"
import type NoteListOptions from "@/types/notes/NoteListOptions.types.js"
import NotesRepository from "./notes.repository.js"

const NEWEST_FIRST = [{ createdAt: "desc" }, { id: "desc" }] as const

@Injectable()
class PrismaNotesRepository extends NotesRepository {
    constructor(private readonly prisma: PrismaClient) {
        super()
    }

    create(note: NewNote): Promise<Note> {
        return this.prisma.note.create({ data: note })
    }

    findById(id: string): Promise<Note | null> {
        return this.prisma.note.findUnique({ where: { id } })
    }

    list(options: NoteListOptions): Promise<Note[]> {
        return this.prisma.note.findMany({
            orderBy: [...NEWEST_FIRST],
            take: options.limit,
            skip: options.offset,
        })
    }
}

export { PrismaNotesRepository }

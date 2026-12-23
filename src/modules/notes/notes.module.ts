import { Module } from "@nestjs/common"
import { NotesController } from "./notes.controller.js"
import NotesRepository from "./notes.repository.js"
import { NotesService } from "./notes.service.js"
import { PrismaNotesRepository } from "./prisma-notes.repository.js"

@Module({
    controllers: [NotesController],
    providers: [NotesService, { provide: NotesRepository, useClass: PrismaNotesRepository }],
})
class NotesModule {}

export { NotesModule }

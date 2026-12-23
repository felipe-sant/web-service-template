import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger"
import ApiStandardErrors from "@/common/decorators/api-standard-errors.decorator.js"
import type NoteList from "@/types/notes/NoteList.types.js"
import type NoteOutput from "@/types/notes/NoteOutput.types.js"
import { CreateNoteDto } from "./dto/create-note.dto.js"
import { FindNoteParamsDto } from "./dto/find-note-params.dto.js"
import { ListNotesQueryDto } from "./dto/list-notes-query.dto.js"
import { NoteListDto, NoteOutputDto } from "./dto/note-responses.dto.js"
import { NotesService } from "./notes.service.js"

@ApiTags("notes")
@Controller("notes")
class NotesController {
    constructor(private readonly notesService: NotesService) {}

    @ApiOperation({ summary: "Cria uma nota." })
    @ApiCreatedResponse({ type: NoteOutputDto })
    @ApiStandardErrors({ hasInput: true })
    @Post()
    create(@Body() body: CreateNoteDto): Promise<NoteOutput> {
        return this.notesService.create(body)
    }

    @ApiOperation({ summary: "Lista notas, das mais novas para as mais antigas." })
    @ApiOkResponse({ type: NoteListDto })
    @ApiStandardErrors({ hasInput: true })
    @Get()
    list(@Query() query: ListNotesQueryDto): Promise<NoteList> {
        return this.notesService.list({ limit: query.limit, offset: query.offset })
    }

    @ApiOperation({ summary: "Busca uma nota pelo identificador." })
    @ApiOkResponse({ type: NoteOutputDto })
    @ApiStandardErrors({ hasInput: true, notFound: true })
    @Get(":id")
    find(@Param() params: FindNoteParamsDto): Promise<NoteOutput> {
        return this.notesService.find(params.id)
    }
}

export { NotesController }

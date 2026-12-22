import { ApiProperty } from "@nestjs/swagger"
import type NoteList from "@/types/notes/NoteList.types.js"
import type NoteOutput from "@/types/notes/NoteOutput.types.js"

class NoteOutputDto implements NoteOutput {
    @ApiProperty({ format: "uuid", example: "3f1c2a54-9d7e-4b6a-8c1d-5e2f7a9b0c13" })
    id!: string

    @ApiProperty({ example: "Lista de compras" })
    title!: string

    @ApiProperty({ type: String, nullable: true, example: "Leite, pão e café" })
    content!: string | null

    @ApiProperty({ format: "date-time", example: "2026-12-21T10:30:00.000Z" })
    createdAt!: string
}

class NoteListDto implements NoteList {
    @ApiProperty({ type: [NoteOutputDto] })
    items!: NoteOutputDto[]

    @ApiProperty({ example: 10 })
    limit!: number

    @ApiProperty({ example: 0 })
    offset!: number
}

export { NoteListDto, NoteOutputDto }

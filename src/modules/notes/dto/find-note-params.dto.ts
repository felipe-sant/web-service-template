import { ApiProperty } from "@nestjs/swagger"
import { IsUUID } from "class-validator"

class FindNoteParamsDto {
    @ApiProperty({
        format: "uuid",
        example: "3f1c2a54-9d7e-4b6a-8c1d-5e2f7a9b0c13",
        description: "Identificador da nota.",
    })
    @IsUUID(undefined, { message: "id deve ser um UUID válido" })
    id!: string
}

export { FindNoteParamsDto }

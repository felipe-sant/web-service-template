import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from "class-validator"

const MAX_TITLE_LENGTH = 120
const MAX_CONTENT_LENGTH = 2000
const HAS_NON_WHITESPACE = /\S/

class CreateNoteDto {
    @ApiProperty({
        example: "Lista de compras",
        maxLength: MAX_TITLE_LENGTH,
        description: "Título, sem ser só espaços. É gravado como foi enviado.",
    })
    @IsString({ message: "title deve ser um texto" })
    @IsNotEmpty({ message: "title não pode ser vazio" })
    @Matches(HAS_NON_WHITESPACE, { message: "title não pode ter só espaços" })
    @MaxLength(MAX_TITLE_LENGTH, {
        message: `title deve ter no máximo ${MAX_TITLE_LENGTH} caracteres`,
    })
    title!: string

    @ApiProperty({
        required: false,
        nullable: true,
        example: "Leite, pão e café",
        maxLength: MAX_CONTENT_LENGTH,
        description: "Conteúdo opcional, sem ser só espaços. Nulo vale como não enviado.",
    })
    @IsOptional()
    @IsString({ message: "content deve ser um texto" })
    @IsNotEmpty({ message: "content não pode ser vazio" })
    @Matches(HAS_NON_WHITESPACE, { message: "content não pode ter só espaços" })
    @MaxLength(MAX_CONTENT_LENGTH, {
        message: `content deve ter no máximo ${MAX_CONTENT_LENGTH} caracteres`,
    })
    content?: string | null
}

export { CreateNoteDto }

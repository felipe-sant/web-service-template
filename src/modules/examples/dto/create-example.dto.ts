import { IsInt, IsNotEmpty, IsString, Matches, MaxLength, Min } from "class-validator"

const MAX_NAME_LENGTH = 100
const HAS_NON_WHITESPACE = /\S/

class CreateExampleDto {
    @IsString({ message: "name deve ser um texto" })
    @IsNotEmpty({ message: "name não pode ser vazio" })
    @Matches(HAS_NON_WHITESPACE, { message: "name não pode ter só espaços" })
    @MaxLength(MAX_NAME_LENGTH, {
        message: `name deve ter no máximo ${MAX_NAME_LENGTH} caracteres`,
    })
    name!: string

    @IsInt({ message: "quantity deve ser um número inteiro" })
    @Min(1, { message: "quantity deve ser no mínimo 1" })
    quantity!: number
}

export { CreateExampleDto }

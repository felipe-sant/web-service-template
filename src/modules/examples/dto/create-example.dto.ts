import { IsInt, IsNotEmpty, IsString, Matches, MaxLength, Min } from "class-validator"

const MAX_NAME_LENGTH = 100
const HAS_NON_WHITESPACE = /\S/

class CreateExampleDto {
    @IsString()
    @IsNotEmpty()
    @Matches(HAS_NON_WHITESPACE, { message: "name must not be only whitespace" })
    @MaxLength(MAX_NAME_LENGTH)
    name!: string

    @IsInt()
    @Min(1)
    quantity!: number
}

export { CreateExampleDto }

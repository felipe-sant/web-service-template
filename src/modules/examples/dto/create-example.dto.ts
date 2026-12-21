import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from "class-validator"

const MAX_NAME_LENGTH = 100

class CreateExampleDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(MAX_NAME_LENGTH)
    name!: string

    @IsInt()
    @Min(1)
    quantity!: number
}

export { CreateExampleDto }

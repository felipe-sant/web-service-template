import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsInt, IsOptional, Max, Min } from "class-validator"

const DEFAULT_LIMIT = 10
const MAX_LIMIT = 100
const DEFAULT_OFFSET = 0
const MAX_OFFSET = 2147483647

class ListNotesQueryDto {
    @ApiProperty({
        required: false,
        default: DEFAULT_LIMIT,
        minimum: 1,
        maximum: MAX_LIMIT,
        description: "Quantidade máxima de notas.",
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: "limit deve ser um número inteiro" })
    @Min(1, { message: "limit deve ser no mínimo 1" })
    @Max(MAX_LIMIT, { message: `limit deve ser no máximo ${MAX_LIMIT}` })
    limit: number = DEFAULT_LIMIT

    @ApiProperty({
        required: false,
        default: DEFAULT_OFFSET,
        minimum: 0,
        maximum: MAX_OFFSET,
        description: "Quantidade de notas a pular.",
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: "offset deve ser um número inteiro" })
    @Min(0, { message: "offset deve ser no mínimo 0" })
    @Max(MAX_OFFSET, { message: `offset deve ser no máximo ${MAX_OFFSET}` })
    offset: number = DEFAULT_OFFSET
}

export { ListNotesQueryDto }

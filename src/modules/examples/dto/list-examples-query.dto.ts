import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsInt, IsOptional, Max, Min } from "class-validator"

const DEFAULT_LIMIT = 10
const MAX_LIMIT = 100

class ListExamplesQueryDto {
    @ApiProperty({
        required: false,
        default: DEFAULT_LIMIT,
        minimum: 1,
        maximum: MAX_LIMIT,
        description: "Limite de itens.",
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: "limit deve ser um número inteiro" })
    @Min(1, { message: "limit deve ser no mínimo 1" })
    @Max(MAX_LIMIT, { message: `limit deve ser no máximo ${MAX_LIMIT}` })
    limit: number = DEFAULT_LIMIT
}

export { ListExamplesQueryDto }

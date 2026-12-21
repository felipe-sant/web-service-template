import { Type } from "class-transformer"
import { IsInt, IsOptional, Max, Min } from "class-validator"

const DEFAULT_LIMIT = 10
const MAX_LIMIT = 100

class ListExamplesQueryDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(MAX_LIMIT)
    limit: number = DEFAULT_LIMIT
}

export { ListExamplesQueryDto }

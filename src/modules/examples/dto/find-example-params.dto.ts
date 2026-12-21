import { Type } from "class-transformer"
import { IsInt, Min } from "class-validator"

class FindExampleParamsDto {
    @Type(() => Number)
    @IsInt()
    @Min(1)
    id!: number
}

export { FindExampleParamsDto }

import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsInt, Min } from "class-validator"

class FindExampleParamsDto {
    @ApiProperty({ example: 42, minimum: 1, description: "Identificador inteiro." })
    @Type(() => Number)
    @IsInt({ message: "id deve ser um número inteiro" })
    @Min(1, { message: "id deve ser no mínimo 1" })
    id!: number
}

export { FindExampleParamsDto }

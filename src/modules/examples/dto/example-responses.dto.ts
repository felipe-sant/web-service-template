import { ApiProperty } from "@nestjs/swagger"
import type ExampleCreated from "@/types/examples/ExampleCreated.types.js"
import type ExampleFound from "@/types/examples/ExampleFound.types.js"
import type ExampleList from "@/types/examples/ExampleList.types.js"

class ExampleCreatedDto implements ExampleCreated {
    @ApiProperty({ example: "Caneta" })
    name!: string

    @ApiProperty({ example: 2 })
    quantity!: number
}

class ExampleFoundDto implements ExampleFound {
    @ApiProperty({ example: 42 })
    id!: number
}

class ExampleListDto implements ExampleList {
    @ApiProperty({ example: 10 })
    limit!: number
}

export { ExampleCreatedDto, ExampleFoundDto, ExampleListDto }

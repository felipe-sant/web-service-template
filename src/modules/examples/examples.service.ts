import { Injectable } from "@nestjs/common"
import type ExampleCreated from "@/types/examples/ExampleCreated.types.js"
import type ExampleFound from "@/types/examples/ExampleFound.types.js"
import type ExampleList from "@/types/examples/ExampleList.types.js"
import type { CreateExampleDto } from "./dto/create-example.dto.js"

@Injectable()
class ExamplesService {
    create(input: CreateExampleDto): ExampleCreated {
        return { name: input.name, quantity: input.quantity }
    }

    find(id: number): ExampleFound {
        return { id }
    }

    list(limit: number): ExampleList {
        return { limit }
    }
}

export { ExamplesService }

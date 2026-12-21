import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common"
import type ExampleCreated from "@/types/examples/ExampleCreated.types.js"
import type ExampleFound from "@/types/examples/ExampleFound.types.js"
import type ExampleList from "@/types/examples/ExampleList.types.js"
import { CreateExampleDto } from "./dto/create-example.dto.js"
import { FindExampleParamsDto } from "./dto/find-example-params.dto.js"
import { ListExamplesQueryDto } from "./dto/list-examples-query.dto.js"
import { ExamplesService } from "./examples.service.js"

@Controller("examples")
class ExamplesController {
    constructor(private readonly examplesService: ExamplesService) {}

    @Post()
    create(@Body() body: CreateExampleDto): ExampleCreated {
        return this.examplesService.create(body)
    }

    @Get()
    list(@Query() query: ListExamplesQueryDto): ExampleList {
        return this.examplesService.list(query.limit)
    }

    @Get(":id")
    find(@Param() params: FindExampleParamsDto): ExampleFound {
        return this.examplesService.find(params.id)
    }
}

export { ExamplesController }

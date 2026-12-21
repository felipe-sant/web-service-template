import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger"
import ApiStandardErrors from "@/common/decorators/api-standard-errors.decorator.js"
import type ExampleCreated from "@/types/examples/ExampleCreated.types.js"
import type ExampleFound from "@/types/examples/ExampleFound.types.js"
import type ExampleList from "@/types/examples/ExampleList.types.js"
import { CreateExampleDto } from "./dto/create-example.dto.js"
import { FindExampleParamsDto } from "./dto/find-example-params.dto.js"
import { ListExamplesQueryDto } from "./dto/list-examples-query.dto.js"
import { ExampleCreatedDto, ExampleFoundDto, ExampleListDto } from "./dto/example-responses.dto.js"
import { ExamplesService } from "./examples.service.js"

@ApiTags("examples")
@Controller("examples")
class ExamplesController {
    constructor(private readonly examplesService: ExamplesService) {}

    @ApiOperation({ summary: "Cria um exemplo a partir de um corpo validado." })
    @ApiCreatedResponse({ type: ExampleCreatedDto })
    @ApiStandardErrors({ hasInput: true })
    @Post()
    create(@Body() body: CreateExampleDto): ExampleCreated {
        return this.examplesService.create(body)
    }

    @ApiOperation({ summary: "Lista exemplos, com limite vindo da consulta." })
    @ApiOkResponse({ type: ExampleListDto })
    @ApiStandardErrors({ hasInput: true })
    @Get()
    list(@Query() query: ListExamplesQueryDto): ExampleList {
        return this.examplesService.list(query.limit)
    }

    @ApiOperation({ summary: "Busca um exemplo pelo número na URL." })
    @ApiOkResponse({ type: ExampleFoundDto })
    @ApiStandardErrors({ hasInput: true, notFound: true })
    @Get(":id")
    find(@Param() params: FindExampleParamsDto): ExampleFound {
        return this.examplesService.find(params.id)
    }
}

export { ExamplesController }

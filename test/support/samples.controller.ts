import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger"
import ApiStandardErrors from "@/common/decorators/api-standard-errors.decorator.js"
import {
    CreateSampleDto,
    FindSampleParamsDto,
    ListSamplesQueryDto,
    SampleCreatedDto,
    SampleFoundDto,
    SampleListDto,
} from "./samples.dto.js"

@ApiTags("samples")
@Controller("samples")
class SamplesController {
    @ApiOperation({ summary: "Cria uma amostra a partir de um corpo validado." })
    @ApiCreatedResponse({ type: SampleCreatedDto })
    @ApiStandardErrors({ hasInput: true })
    @Post()
    create(@Body() body: CreateSampleDto): { name: string; quantity: number } {
        return { name: body.name, quantity: body.quantity }
    }

    @ApiOperation({ summary: "Lista amostras, com limite vindo da consulta." })
    @ApiOkResponse({ type: SampleListDto })
    @ApiStandardErrors({ hasInput: true })
    @Get()
    list(@Query() query: ListSamplesQueryDto): { limit: number } {
        return { limit: query.limit }
    }

    @ApiOperation({ summary: "Busca uma amostra pelo número na URL." })
    @ApiOkResponse({ type: SampleFoundDto })
    @ApiStandardErrors({ hasInput: true, notFound: true })
    @Get(":id")
    find(@Param() params: FindSampleParamsDto): { id: number } {
        return { id: params.id }
    }
}

export { SamplesController }

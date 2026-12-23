import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Matches,
    Max,
    MaxLength,
    Min,
} from "class-validator"

const MAX_NAME_LENGTH = 100
const HAS_NON_WHITESPACE = /\S/
const DEFAULT_LIMIT = 10
const MAX_LIMIT = 100

class CreateSampleDto {
    @ApiProperty({
        example: "Caneta",
        maxLength: MAX_NAME_LENGTH,
        description: "Nome, sem ser só espaços.",
    })
    @IsString({ message: "name deve ser um texto" })
    @IsNotEmpty({ message: "name não pode ser vazio" })
    @Matches(HAS_NON_WHITESPACE, { message: "name não pode ter só espaços" })
    @MaxLength(MAX_NAME_LENGTH, {
        message: `name deve ter no máximo ${MAX_NAME_LENGTH} caracteres`,
    })
    name!: string

    @ApiProperty({ example: 2, minimum: 1, description: "Quantidade inteira." })
    @IsInt({ message: "quantity deve ser um número inteiro" })
    @Min(1, { message: "quantity deve ser no mínimo 1" })
    quantity!: number
}

class FindSampleParamsDto {
    @ApiProperty({ example: 42, minimum: 1, description: "Identificador inteiro." })
    @Type(() => Number)
    @IsInt({ message: "id deve ser um número inteiro" })
    @Min(1, { message: "id deve ser no mínimo 1" })
    id!: number
}

class ListSamplesQueryDto {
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

class SampleCreatedDto {
    @ApiProperty({ example: "Caneta" })
    name!: string

    @ApiProperty({ example: 2 })
    quantity!: number
}

class SampleFoundDto {
    @ApiProperty({ example: 42 })
    id!: number
}

class SampleListDto {
    @ApiProperty({ example: 10 })
    limit!: number
}

export {
    CreateSampleDto,
    FindSampleParamsDto,
    ListSamplesQueryDto,
    SampleCreatedDto,
    SampleFoundDto,
    SampleListDto,
}

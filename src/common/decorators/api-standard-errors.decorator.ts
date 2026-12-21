import { applyDecorators } from "@nestjs/common"
import {
    ApiBadRequestResponse,
    ApiInternalServerErrorResponse,
    ApiNotFoundResponse,
} from "@nestjs/swagger"
import { ErrorResponseDto, ValidationErrorResponseDto } from "@/common/dto/error-response.dto.js"

type StandardErrorsOptions = {
    hasInput?: boolean
    notFound?: boolean
}

function ApiStandardErrors(options: StandardErrorsOptions = {}): MethodDecorator & ClassDecorator {
    const decorators = [
        ApiInternalServerErrorResponse({
            description: "Erro inesperado no servidor.",
            type: ErrorResponseDto,
        }),
    ]
    if (options.hasInput === true) {
        decorators.push(
            ApiBadRequestResponse({
                description: "Entrada inválida. Lista os campos errados em errors.",
                type: ValidationErrorResponseDto,
            }),
        )
    }
    if (options.notFound === true) {
        decorators.push(
            ApiNotFoundResponse({ description: "Recurso não encontrado.", type: ErrorResponseDto }),
        )
    }
    return applyDecorators(...decorators)
}

export default ApiStandardErrors

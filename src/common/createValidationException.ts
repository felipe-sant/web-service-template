import { BadRequestException } from "@nestjs/common"
import type { ValidationError } from "class-validator"
import type FieldError from "@/types/errors/FieldError.types.js"

const VALIDATION_FAILED_MESSAGE = "Requisição inválida"
const WHITELIST_CONSTRAINT = "whitelistValidation"

function translateConstraint(constraint: string, message: string, field: string): string {
    return constraint === WHITELIST_CONSTRAINT ? `${field} não é um campo permitido` : message
}

function flattenErrors(errors: ValidationError[], parentPath: string): FieldError[] {
    return errors.flatMap((error) => {
        const field = parentPath === "" ? error.property : `${parentPath}.${error.property}`
        const own = Object.entries(error.constraints ?? {}).map(([constraint, message]) => ({
            field,
            message: translateConstraint(constraint, message, error.property),
        }))
        return [...own, ...flattenErrors(error.children ?? [], field)]
    })
}

function createValidationException(errors: ValidationError[]): BadRequestException {
    return new BadRequestException({
        message: VALIDATION_FAILED_MESSAGE,
        errors: flattenErrors(errors, ""),
    })
}

export default createValidationException

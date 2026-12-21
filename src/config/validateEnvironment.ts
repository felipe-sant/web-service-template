import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import EnvironmentVariables from "./EnvironmentVariables.js"

const ERROR_SEPARATOR = "; "

function validateEnvironment(rawEnvironment: Record<string, unknown>): EnvironmentVariables {
    const environment = plainToInstance(EnvironmentVariables, rawEnvironment, {
        enableImplicitConversion: false,
    })
    const errors = validateSync(environment, { stopAtFirstError: true })
    if (errors.length > 0) {
        const messages = errors.flatMap((error) => Object.values(error.constraints ?? {}))
        throw new Error(`Configuração inválida: ${messages.join(ERROR_SEPARATOR)}`)
    }
    return environment
}

export default validateEnvironment

import { Transform } from "class-transformer"
import { IsIn, IsInt } from "class-validator"
import type { ValidationArguments } from "class-validator"
import DEFAULT_PORT from "./defaultPort.js"
import resolvePort from "./resolvePort.js"

const ALLOWED_NODE_ENVS = ["development", "test", "production"] as const

const ALLOWED_LOG_LEVELS = ["error", "warn", "log", "debug", "verbose"] as const
const DEFAULT_LOG_LEVEL = "log"

const PORT_RULE = "inteiro de 1 a 65535"
const NODE_ENV_RULE = "development, test ou production"
const LOG_LEVEL_RULE = "error, warn, log, debug ou verbose"

function invalidValueMessage(
    variableName: string,
    rule: string,
): (arguments_: { value: unknown }) => string {
    return ({ value }) => `${variableName} inválida: "${String(value)}" (${rule})`
}

function parsePort(value: unknown): unknown {
    try {
        return resolvePort({ PORT: typeof value === "string" ? value : undefined })
    } catch {
        return value
    }
}

function parseLogLevel(value: unknown): unknown {
    return value === "" || value === undefined ? DEFAULT_LOG_LEVEL : value
}

function nodeEnvMessage({ value }: ValidationArguments): string {
    if (value === undefined || value === "") {
        return `NODE_ENV ausente (${NODE_ENV_RULE})`
    }
    return `NODE_ENV inválida: "${value}" (${NODE_ENV_RULE})`
}

class EnvironmentVariables {
    @Transform(({ value }) => parsePort(value))
    @IsInt({ message: invalidValueMessage("PORT", PORT_RULE) })
    PORT: number = DEFAULT_PORT

    @IsIn(ALLOWED_NODE_ENVS, { message: nodeEnvMessage })
    NODE_ENV!: (typeof ALLOWED_NODE_ENVS)[number]

    @Transform(({ value }) => parseLogLevel(value))
    @IsIn(ALLOWED_LOG_LEVELS, { message: invalidValueMessage("LOG_LEVEL", LOG_LEVEL_RULE) })
    LOG_LEVEL: (typeof ALLOWED_LOG_LEVELS)[number] = DEFAULT_LOG_LEVEL
}

export default EnvironmentVariables

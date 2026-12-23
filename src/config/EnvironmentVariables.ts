import { Expose, Transform } from "class-transformer"
import { IsArray, IsBoolean, IsIn, IsInt, IsUrl, Min } from "class-validator"
import type { ValidationArguments } from "class-validator"
import ALLOWED_LOG_LEVELS from "./allowedLogLevels.js"
import DEFAULT_LOG_LEVEL from "./defaultLogLevel.js"
import DEFAULT_SHUTDOWN_TIMEOUT_MS from "./defaultShutdownTimeout.js"
import DEFAULT_PORT from "./defaultPort.js"
import parseCorsOrigins from "./parseCorsOrigins.js"
import resolvePort from "./resolvePort.js"

const ALLOWED_NODE_ENVS = ["development", "test", "production"] as const

const PORT_RULE = "inteiro de 1 a 65535"
const NODE_ENV_RULE = "development, test ou production"
const CORS_ORIGINS_RULE =
    "lista separada por vírgula de origens http ou https, sem caminho, como https://app.exemplo.com"
const SHUTDOWN_TIMEOUT_RULE = "inteiro positivo, em milissegundos"
const DIGITS_ONLY = /^\d+$/
const DOCS_ENABLED_RULE = "true ou false"
const DATABASE_URL_RULE =
    "URL postgresql:// ou postgres://, como postgresql://usuario:senha@localhost:5432/banco"
const DATABASE_URL_PROTOCOLS = ["postgresql", "postgres"]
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

function parseShutdownTimeout(value: unknown): unknown {
    if (value === undefined || value === "") {
        return DEFAULT_SHUTDOWN_TIMEOUT_MS
    }
    return typeof value === "string" && DIGITS_ONLY.test(value) ? Number(value) : value
}

function readNodeEnv(source: unknown): unknown {
    return typeof source === "object" && source !== null && "NODE_ENV" in source
        ? source.NODE_ENV
        : undefined
}

function parseDocsEnabled(value: unknown, nodeEnv: unknown): unknown {
    if (value === undefined || value === "") {
        return nodeEnv !== "production"
    }
    if (value === "true") {
        return true
    }
    return value === "false" ? false : value
}

function nodeEnvMessage({ value }: ValidationArguments): string {
    if (value === undefined || value === "") {
        return `NODE_ENV ausente (${NODE_ENV_RULE})`
    }
    return `NODE_ENV inválida: "${value}" (${NODE_ENV_RULE})`
}

function databaseUrlMessage({ value }: ValidationArguments): string {
    if (value === undefined || value === "") {
        return `DATABASE_URL ausente (${DATABASE_URL_RULE})`
    }
    return `DATABASE_URL inválida (${DATABASE_URL_RULE})`
}

class EnvironmentVariables {
    @Transform(({ value }) => parsePort(value))
    @IsInt({ message: invalidValueMessage("PORT", PORT_RULE) })
    PORT: number = DEFAULT_PORT

    @IsIn(ALLOWED_NODE_ENVS, { message: nodeEnvMessage })
    NODE_ENV!: (typeof ALLOWED_NODE_ENVS)[number]

    @Transform(({ value }) => parseCorsOrigins(value))
    @IsArray({ message: invalidValueMessage("CORS_ORIGINS", CORS_ORIGINS_RULE) })
    CORS_ORIGINS: string[] = []

    @Transform(({ value }) => parseShutdownTimeout(value))
    @IsInt({ message: invalidValueMessage("SHUTDOWN_TIMEOUT_MS", SHUTDOWN_TIMEOUT_RULE) })
    @Min(1, { message: invalidValueMessage("SHUTDOWN_TIMEOUT_MS", SHUTDOWN_TIMEOUT_RULE) })
    SHUTDOWN_TIMEOUT_MS: number = DEFAULT_SHUTDOWN_TIMEOUT_MS

    @Expose()
    @Transform(({ value, obj }) => parseDocsEnabled(value, readNodeEnv(obj)))
    @IsBoolean({ message: invalidValueMessage("DOCS_ENABLED", DOCS_ENABLED_RULE) })
    DOCS_ENABLED!: boolean

    @IsUrl(
        {
            protocols: DATABASE_URL_PROTOCOLS,
            require_protocol: true,
            require_tld: false,
            allow_underscores: true,
        },
        { message: databaseUrlMessage },
    )
    DATABASE_URL!: string

    @Transform(({ value }) => parseLogLevel(value))
    @IsIn(ALLOWED_LOG_LEVELS, { message: invalidValueMessage("LOG_LEVEL", LOG_LEVEL_RULE) })
    LOG_LEVEL: (typeof ALLOWED_LOG_LEVELS)[number] = DEFAULT_LOG_LEVEL
}

export default EnvironmentVariables

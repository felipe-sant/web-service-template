import { Transform } from "class-transformer"
import { IsIn, IsInt, Max, Min } from "class-validator"
import resolvePort from "./resolvePort.js"

const ALLOWED_NODE_ENVS = ["development", "test", "production"] as const
const DEFAULT_NODE_ENV = "development"
const LOWEST_PORT = 1
const HIGHEST_PORT = 65535

const PORT_RULE = "inteiro de 1 a 65535"
const NODE_ENV_RULE = "development, test ou production"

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

function parseNodeEnv(value: unknown): unknown {
    return value === "" || value === undefined ? DEFAULT_NODE_ENV : value
}

class EnvironmentVariables {
    @Transform(({ value }) => parsePort(value))
    @IsInt({ message: invalidValueMessage("PORT", PORT_RULE) })
    @Min(LOWEST_PORT, { message: invalidValueMessage("PORT", PORT_RULE) })
    @Max(HIGHEST_PORT, { message: invalidValueMessage("PORT", PORT_RULE) })
    PORT: number = 3000

    @Transform(({ value }) => parseNodeEnv(value))
    @IsIn(ALLOWED_NODE_ENVS, { message: invalidValueMessage("NODE_ENV", NODE_ENV_RULE) })
    NODE_ENV: (typeof ALLOWED_NODE_ENVS)[number] = DEFAULT_NODE_ENV
}

export default EnvironmentVariables

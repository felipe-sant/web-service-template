import { Transform } from "class-transformer"
import { IsIn, IsInt, Max, Min } from "class-validator"
import resolvePort from "./resolvePort.js"

const ALLOWED_NODE_ENVS = ["development", "test", "production"] as const
const DEFAULT_NODE_ENV = "development"
const LOWEST_PORT = 1
const HIGHEST_PORT = 65535

function invalidValueMessage(variableName: string): (arguments_: { value: unknown }) => string {
    return ({ value }) => `${variableName} inválida: "${String(value)}"`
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
    @IsInt({ message: invalidValueMessage("PORT") })
    @Min(LOWEST_PORT, { message: invalidValueMessage("PORT") })
    @Max(HIGHEST_PORT, { message: invalidValueMessage("PORT") })
    PORT: number = 3000

    @Transform(({ value }) => parseNodeEnv(value))
    @IsIn(ALLOWED_NODE_ENVS, { message: invalidValueMessage("NODE_ENV") })
    NODE_ENV: (typeof ALLOWED_NODE_ENVS)[number] = DEFAULT_NODE_ENV
}

export default EnvironmentVariables

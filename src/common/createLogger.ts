import { ConsoleLogger } from "@nestjs/common"
import type { LogLevel } from "@nestjs/common"
import type ConfigurableLogLevel from "@/types/logging/ConfigurableLogLevel.types.js"

const LEVELS_BY_SEVERITY: LogLevel[] = ["error", "warn", "log", "debug", "verbose"]

function levelsUpTo(level: ConfigurableLogLevel): LogLevel[] {
    return LEVELS_BY_SEVERITY.slice(0, LEVELS_BY_SEVERITY.indexOf(level) + 1)
}

function createLogger(level: ConfigurableLogLevel): ConsoleLogger {
    return new ConsoleLogger({ json: true, logLevels: levelsUpTo(level) })
}

export default createLogger

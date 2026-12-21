import { ConsoleLogger } from "@nestjs/common"
import type { LogLevel } from "@nestjs/common"
import ALLOWED_LOG_LEVELS from "@/config/allowedLogLevels.js"
import type ConfigurableLogLevel from "@/types/logging/ConfigurableLogLevel.types.js"

function levelsUpTo(level: ConfigurableLogLevel): LogLevel[] {
    return ALLOWED_LOG_LEVELS.slice(0, ALLOWED_LOG_LEVELS.indexOf(level) + 1)
}

function createLogger(level: ConfigurableLogLevel): ConsoleLogger {
    return new ConsoleLogger({ json: true, logLevels: levelsUpTo(level) })
}

export default createLogger

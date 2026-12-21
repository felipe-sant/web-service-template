import type ALLOWED_LOG_LEVELS from "@/config/allowedLogLevels.js"

type ConfigurableLogLevel = (typeof ALLOWED_LOG_LEVELS)[number]

export default ConfigurableLogLevel

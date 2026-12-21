import { Logger } from "@nestjs/common"

const REQUEST_LOG_CONTEXT = "HTTP"
const CLIENT_ERROR_STATUS = 400
const SERVER_ERROR_STATUS = 500
const NANOSECONDS_PER_MILLISECOND = 1_000_000n

type RequestLike = {
    method: string
    originalUrl: string
}

type ResponseLike = {
    statusCode: number
    on(event: "finish", listener: () => void): unknown
}

function createRequestLogger(): (
    request: RequestLike,
    response: ResponseLike,
    next: () => void,
) => void {
    const logger = new Logger(REQUEST_LOG_CONTEXT)
    return (request, response, next) => {
        const startedAt = process.hrtime.bigint()
        response.on("finish", () => {
            const durationMs = Number(
                (process.hrtime.bigint() - startedAt) / NANOSECONDS_PER_MILLISECOND,
            )
            const line = {
                method: request.method,
                path: request.originalUrl.split("?")[0] ?? "",
                statusCode: response.statusCode,
                durationMs,
            }
            if (response.statusCode >= SERVER_ERROR_STATUS) {
                logger.error(line)
            } else if (response.statusCode >= CLIENT_ERROR_STATUS) {
                logger.warn(line)
            } else {
                logger.log(line)
            }
        })
        next()
    }
}

export default createRequestLogger

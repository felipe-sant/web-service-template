import { Logger } from "@nestjs/common"

const REQUEST_LOG_CONTEXT = "HTTP"
const CLIENT_ERROR_STATUS = 400
const SERVER_ERROR_STATUS = 500
const CLIENT_CLOSED_REQUEST_STATUS = 499
const NANOSECONDS_PER_MILLISECOND = 1_000_000n

type RequestLike = {
    method: string
    originalUrl: string
}

type ResponseLike = {
    statusCode: number
    writableFinished: boolean
    on(event: "finish" | "close", listener: () => void): unknown
}

function createRequestLogger(): (
    request: RequestLike,
    response: ResponseLike,
    next: () => void,
) => void {
    const logger = new Logger(REQUEST_LOG_CONTEXT)
    return (request, response, next) => {
        const startedAt = process.hrtime.bigint()
        let alreadyLogged = false
        const logOnce = (): void => {
            if (alreadyLogged) {
                return
            }
            alreadyLogged = true
            const durationMs = Number(
                (process.hrtime.bigint() - startedAt) / NANOSECONDS_PER_MILLISECOND,
            )
            const line = {
                method: request.method,
                path: request.originalUrl.split("?")[0] ?? "",
                statusCode: response.writableFinished
                    ? response.statusCode
                    : CLIENT_CLOSED_REQUEST_STATUS,
                durationMs,
            }
            if (line.statusCode >= SERVER_ERROR_STATUS) {
                logger.error(line)
            } else if (line.statusCode >= CLIENT_ERROR_STATUS) {
                logger.warn(line)
            } else {
                logger.log(line)
            }
        }
        response.on("finish", logOnce)
        response.on("close", logOnce)
        next()
    }
}

export default createRequestLogger

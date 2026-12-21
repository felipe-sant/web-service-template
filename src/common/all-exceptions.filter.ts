import { Catch, HttpException, HttpStatus, Logger } from "@nestjs/common"
import type { ArgumentsHost, ExceptionFilter } from "@nestjs/common"
import { HttpAdapterHost } from "@nestjs/core"
import type ErrorResponse from "@/types/errors/ErrorResponse.types.js"
import type FieldError from "@/types/errors/FieldError.types.js"

const INTERNAL_ERROR_MESSAGE = "Erro interno do servidor"
const MESSAGE_SEPARATOR = "; "

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null
}

function toText(message: unknown, fallback: string): string {
    if (typeof message === "string") {
        return message
    }
    if (Array.isArray(message)) {
        return message.map(String).join(MESSAGE_SEPARATOR)
    }
    return fallback
}

function isFieldError(value: unknown): value is FieldError {
    return isRecord(value) && typeof value.field === "string" && typeof value.message === "string"
}

function extractFieldErrors(body: unknown): FieldError[] | undefined {
    if (isRecord(body) && Array.isArray(body.errors)) {
        return body.errors.filter(isFieldError)
    }
    return undefined
}

@Catch()
class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name)

    constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

    catch(exception: unknown, host: ArgumentsHost): void {
        const { httpAdapter } = this.httpAdapterHost
        const context = host.switchToHttp()
        const request = context.getRequest<unknown>()
        const path = httpAdapter.getRequestUrl(request).split("?")[0] ?? ""
        const body = this.buildBody(exception, request, path)
        httpAdapter.reply(context.getResponse(), body, body.statusCode)
    }

    private buildBody(exception: unknown, request: unknown, path: string): ErrorResponse {
        if (exception instanceof HttpException) {
            const status = exception.getStatus()
            const response = exception.getResponse()
            const message = toText(
                isRecord(response) ? response.message : response,
                exception.message,
            )
            const errors = extractFieldErrors(response)
            return errors === undefined
                ? { statusCode: status, message, path }
                : { statusCode: status, message, path, errors }
        }
        this.logUnexpected(exception, request, path)
        return {
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            message: INTERNAL_ERROR_MESSAGE,
            path,
        }
    }

    private logUnexpected(exception: unknown, request: unknown, path: string): void {
        const method = this.httpAdapterHost.httpAdapter.getRequestMethod(request)
        const stack = exception instanceof Error ? exception.stack : String(exception)
        this.logger.error(`Erro inesperado em ${method} ${path}`, stack)
    }
}

export { AllExceptionsFilter }

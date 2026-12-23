import { Catch, HttpException, HttpStatus, Logger, NotFoundException } from "@nestjs/common"
import type { ArgumentsHost, ExceptionFilter } from "@nestjs/common"
import { HttpAdapterHost } from "@nestjs/core"
import { Prisma } from "@/generated/prisma/client.js"
import type ErrorResponse from "@/types/errors/ErrorResponse.types.js"
import type FieldError from "@/types/errors/FieldError.types.js"

const INTERNAL_ERROR_MESSAGE = "Erro interno do servidor"
const MESSAGE_SEPARATOR = "; "
const FIRST_SERVER_ERROR_STATUS = 500
const ROUTE_NOT_FOUND_MESSAGE = "Rota não encontrada"
const ROUTE_NOT_FOUND_PATTERN = /^Cannot [A-Z]+ \//
const INVALID_JSON_MESSAGE = "Corpo da requisição com JSON inválido"
const INVALID_URL_MESSAGE = "Endereço da requisição inválido"
const PAYLOAD_TOO_LARGE_MESSAGE = "Corpo da requisição grande demais"
const UNPROCESSABLE_REQUEST_MESSAGE = "Requisição não pôde ser processada"
const STACK_FRAME_PREFIX = "at "
const LINE_SEPARATOR = "\n"

type PrismaError = Error & { code?: string }

function isPrismaError(value: unknown): value is PrismaError {
    return (
        value instanceof Prisma.PrismaClientKnownRequestError ||
        value instanceof Prisma.PrismaClientUnknownRequestError ||
        value instanceof Prisma.PrismaClientValidationError ||
        value instanceof Prisma.PrismaClientInitializationError ||
        value instanceof Prisma.PrismaClientRustPanicError
    )
}

function describePrismaError(error: PrismaError): string {
    const frames = (error.stack ?? "")
        .split(LINE_SEPARATOR)
        .filter((line) => line.trimStart().startsWith(STACK_FRAME_PREFIX))
    const title = error.code === undefined ? error.name : `${error.name} (${error.code})`
    return [title, ...frames].join(LINE_SEPARATOR)
}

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

const BODY_PARSER_TYPE_PATTERN = /^[a-z]+(\.[a-z.]+)+$/
const BAD_REQUEST_STATUS = 400

function hasBodyParserType(cause: unknown): cause is Record<string, unknown> & { type: string } {
    return (
        isRecord(cause) &&
        typeof cause.type === "string" &&
        BODY_PARSER_TYPE_PATTERN.test(cause.type) &&
        typeof cause.statusCode === "number"
    )
}

function isRouterDecodeError(cause: unknown): boolean {
    return cause instanceof URIError && isRecord(cause) && cause.statusCode === BAD_REQUEST_STATUS
}

function frameworkMessage(exception: HttpException, message: string): string {
    const { cause } = exception
    if (isRouterDecodeError(cause)) {
        return INVALID_URL_MESSAGE
    }
    if (hasBodyParserType(cause)) {
        if (cause instanceof SyntaxError) {
            return INVALID_JSON_MESSAGE
        }
        if (cause.statusCode === HttpStatus.PAYLOAD_TOO_LARGE) {
            return PAYLOAD_TOO_LARGE_MESSAGE
        }
        return UNPROCESSABLE_REQUEST_MESSAGE
    }
    if (exception instanceof NotFoundException && ROUTE_NOT_FOUND_PATTERN.test(message)) {
        return ROUTE_NOT_FOUND_MESSAGE
    }
    return message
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
            if (status >= FIRST_SERVER_ERROR_STATUS) {
                this.logUnexpected(exception, request, path)
                return { statusCode: status, message: INTERNAL_ERROR_MESSAGE, path }
            }
            const message = frameworkMessage(
                exception,
                toText(isRecord(response) ? response.message : response, exception.message),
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

    private describeUnexpected(exception: unknown): string | undefined {
        if (isPrismaError(exception)) {
            return describePrismaError(exception)
        }
        return exception instanceof Error ? exception.stack : String(exception)
    }

    private logUnexpected(exception: unknown, request: unknown, path: string): void {
        const method = this.httpAdapterHost.httpAdapter.getRequestMethod(request)
        const stack = this.describeUnexpected(exception)
        this.logger.error(`Erro inesperado em ${method} ${path}`, stack)
    }
}

export { AllExceptionsFilter }

import type FieldError from "./FieldError.types.js"

type ErrorResponse = {
    statusCode: number
    message: string
    path: string
    errors?: FieldError[]
}

export default ErrorResponse

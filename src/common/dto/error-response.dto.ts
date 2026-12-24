import { ApiProperty } from "@nestjs/swagger"

class ErrorResponseDto {
    @ApiProperty({ example: 404, description: "Código HTTP da resposta." })
    statusCode!: number

    @ApiProperty({ example: "Rota não encontrada", description: "Mensagem em texto." })
    message!: string

    @ApiProperty({
        example: "/api/v1/recursos/9",
        description: "Caminho da requisição, sem a consulta.",
    })
    path!: string
}

class FieldErrorDto {
    @ApiProperty({ example: "quantity", description: "Campo que está errado." })
    field!: string

    @ApiProperty({ example: "quantity deve ser no mínimo 1", description: "Motivo do erro." })
    message!: string
}

class ValidationErrorResponseDto extends ErrorResponseDto {
    @ApiProperty({ type: [FieldErrorDto], description: "Lista dos campos inválidos." })
    errors!: FieldErrorDto[]
}

export { ErrorResponseDto, FieldErrorDto, ValidationErrorResponseDto }

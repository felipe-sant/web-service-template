import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { describe, expect, it } from "vitest"
import { FindNoteParamsDto } from "./find-note-params.dto.js"

function messagesOf(input: Record<string, unknown>): string[] {
    const errors = validateSync(plainToInstance(FindNoteParamsDto, input))
    return errors.flatMap((error) => Object.values(error.constraints ?? {}))
}

describe("FindNoteParamsDto", () => {
    it("aceita um UUID", () => {
        expect(messagesOf({ id: "3f1c2a54-9d7e-4b6a-8c1d-5e2f7a9b0c13" })).toEqual([])
    })

    it.each(["abc", "1", "", "3f1c2a54-9d7e-4b6a-8c1d", "não-é-uuid"])(
        "recusa o id inválido %j com mensagem em português",
        (id) => {
            expect(messagesOf({ id })).toEqual(["id deve ser um UUID válido"])
        },
    )
})

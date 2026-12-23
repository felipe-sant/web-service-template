import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { describe, expect, it } from "vitest"
import { ListNotesQueryDto } from "./list-notes-query.dto.js"

const MAX_OFFSET = 2147483647

function parse(input: Record<string, unknown>): ListNotesQueryDto {
    return plainToInstance(ListNotesQueryDto, input)
}

function messagesOf(input: Record<string, unknown>): Record<string, string[]> {
    const errors = validateSync(parse(input), { whitelist: true, forbidNonWhitelisted: true })
    return Object.fromEntries(
        errors.map((error) => [error.property, Object.values(error.constraints ?? {})]),
    )
}

describe("ListNotesQueryDto", () => {
    it("usa limit 10 e offset 0 quando a consulta não é enviada", () => {
        const query = parse({})

        expect(query.limit).toBe(10)
        expect(query.offset).toBe(0)
        expect(messagesOf({})).toEqual({})
    })

    it("converte limit e offset de texto para número", () => {
        const query = parse({ limit: "5", offset: "20" })

        expect(query.limit).toBe(5)
        expect(query.offset).toBe(20)
    })

    it.each([{ limit: "1" }, { limit: "100" }, { offset: "0" }, { offset: String(MAX_OFFSET) }])(
        "aceita %j",
        (input) => {
            expect(messagesOf(input)).toEqual({})
        },
    )

    it.each(["0", "101", "abc", "1.5", "-1"])("recusa limit %s em português", (limit) => {
        expect(Object.keys(messagesOf({ limit }))).toEqual(["limit"])
        expect(messagesOf({ limit }).limit?.[0]).toMatch(/^limit deve ser /)
    })

    it.each(["-1", "abc", "1.5", String(MAX_OFFSET + 1)])(
        "recusa offset %s em português",
        (offset) => {
            expect(Object.keys(messagesOf({ offset }))).toEqual(["offset"])
            expect(messagesOf({ offset }).offset?.[0]).toMatch(/^offset deve ser /)
        },
    )

    it("recusa parâmetro desconhecido", () => {
        expect(messagesOf({ page: "1" }).page).toBeDefined()
    })
})

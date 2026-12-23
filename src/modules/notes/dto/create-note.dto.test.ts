import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { describe, expect, it } from "vitest"
import { CreateNoteDto } from "./create-note.dto.js"

function messagesOf(input: Record<string, unknown>): Record<string, string[]> {
    const errors = validateSync(plainToInstance(CreateNoteDto, input), {
        whitelist: true,
        forbidNonWhitelisted: true,
    })
    return Object.fromEntries(
        errors.map((error) => [error.property, Object.values(error.constraints ?? {})]),
    )
}

describe("CreateNoteDto", () => {
    it.each([
        { title: "a" },
        { title: "a".repeat(120) },
        { title: "  com espaços  " },
        { title: "Nota", content: "a" },
        { title: "Nota", content: "a".repeat(2000) },
        { title: "Nota", content: null },
    ])("aceita o corpo válido %#", (input) => {
        expect(messagesOf(input)).toEqual({})
    })

    it("recusa title vazio com mensagem em português", () => {
        expect(messagesOf({ title: "" }).title).toContain("title não pode ser vazio")
    })

    it.each([" ", "   ", "\t\n"])("recusa title só com espaços: %j", (title) => {
        expect(messagesOf({ title }).title).toEqual(["title não pode ter só espaços"])
    })

    it("recusa title com 121 caracteres", () => {
        expect(messagesOf({ title: "a".repeat(121) }).title).toEqual([
            "title deve ter no máximo 120 caracteres",
        ])
    })

    it("recusa title ausente", () => {
        expect(messagesOf({}).title).toEqual(
            expect.arrayContaining(["title deve ser um texto", "title não pode ser vazio"]),
        )
    })

    it("recusa title que não é texto", () => {
        expect(messagesOf({ title: 5 }).title).toContain("title deve ser um texto")
    })

    it("recusa content vazio", () => {
        expect(messagesOf({ title: "Nota", content: "" }).content).toContain(
            "content não pode ser vazio",
        )
    })

    it.each([" ", "   "])("recusa content só com espaços: %j", (content) => {
        expect(messagesOf({ title: "Nota", content }).content).toEqual([
            "content não pode ter só espaços",
        ])
    })

    it("recusa content que não é texto", () => {
        expect(messagesOf({ title: "Nota", content: 7 }).content).toContain(
            "content deve ser um texto",
        )
    })

    it("recusa content com 2001 caracteres", () => {
        expect(messagesOf({ title: "Nota", content: "a".repeat(2001) }).content).toEqual([
            "content deve ter no máximo 2000 caracteres",
        ])
    })

    it("recusa campo que não está descrito", () => {
        expect(messagesOf({ title: "Nota", admin: true }).admin).toBeDefined()
    })
})

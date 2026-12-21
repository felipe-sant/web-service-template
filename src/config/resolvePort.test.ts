import { describe, expect, it } from "vitest"
import resolvePort from "./resolvePort.js"

describe("resolvePort", () => {
    it("usa a porta 3000 quando PORT não está definida", () => {
        expect(resolvePort({})).toBe(3000)
    })

    it("usa a porta 3000 quando PORT está vazia", () => {
        expect(resolvePort({ PORT: "" })).toBe(3000)
    })

    it("usa a porta informada em PORT", () => {
        expect(resolvePort({ PORT: "8080" })).toBe(8080)
    })

    it("aceita os limites da faixa de portas", () => {
        expect(resolvePort({ PORT: "1" })).toBe(1)
        expect(resolvePort({ PORT: "65535" })).toBe(65535)
    })

    it.each(["abc", "0", "65536", "-1", "80.5", "3000abc", " 3000"])(
        "recusa PORT inválida: %s",
        (value) => {
            expect(() => resolvePort({ PORT: value })).toThrow(`PORT inválida: "${value}"`)
        },
    )
})

import { describe, expect, it } from "vitest"
import { montarSaudacao } from "./saudacao.js"

describe("montarSaudacao", () => {
    it("devolve a saudação com o nome informado", () => {
        expect(montarSaudacao("Maria")).toBe("Olá, Maria!")
    })
})

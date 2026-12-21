import { describe, expect, it } from "vitest"
import buildGreeting from "./buildGreeting.js"

describe("buildGreeting", () => {
    it("devolve a saudação com o nome informado", () => {
        expect(buildGreeting("Maria")).toBe("Olá, Maria!")
    })
})

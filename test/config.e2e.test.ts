import { Test } from "@nestjs/testing"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

async function compileAppModule(): Promise<unknown> {
    const { AppModule } = await import("@/app.module.js")
    return Test.createTestingModule({ imports: [AppModule] }).compile()
}

describe("configuração da aplicação", () => {
    beforeEach(() => {
        vi.resetModules()
    })

    afterEach(() => {
        vi.unstubAllEnvs()
    })

    it("não sobe quando PORT é inválida e diz qual variável está errada", async () => {
        vi.stubEnv("PORT", "70000")

        await expect(compileAppModule()).rejects.toThrow('PORT inválida: "70000"')
    })

    it("não sobe quando NODE_ENV é inválida e diz qual variável está errada", async () => {
        vi.stubEnv("NODE_ENV", "staging")

        await expect(compileAppModule()).rejects.toThrow('NODE_ENV inválida: "staging"')
    })

    it("sobe quando as variáveis são válidas", async () => {
        vi.stubEnv("PORT", "8080")
        vi.stubEnv("NODE_ENV", "test")

        await expect(compileAppModule()).resolves.toBeDefined()
    })
})

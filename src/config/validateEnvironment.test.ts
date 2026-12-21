import { describe, expect, it } from "vitest"
import validateEnvironment from "./validateEnvironment.js"

describe("validateEnvironment", () => {
    it("aceita valores válidos de PORT e NODE_ENV", () => {
        const environment = validateEnvironment({ PORT: "8080", NODE_ENV: "production" })

        expect(environment.PORT).toBe(8080)
        expect(environment.NODE_ENV).toBe("production")
    })

    it("usa a porta 3000 e o ambiente development quando as variáveis estão ausentes", () => {
        const environment = validateEnvironment({})

        expect(environment.PORT).toBe(3000)
        expect(environment.NODE_ENV).toBe("development")
    })

    it("usa os padrões quando as variáveis estão vazias", () => {
        const environment = validateEnvironment({ PORT: "", NODE_ENV: "" })

        expect(environment.PORT).toBe(3000)
        expect(environment.NODE_ENV).toBe("development")
    })

    it.each(["development", "test", "production"])("aceita NODE_ENV %s", (value) => {
        expect(validateEnvironment({ NODE_ENV: value }).NODE_ENV).toBe(value)
    })

    it("aceita os limites da faixa de portas", () => {
        expect(validateEnvironment({ PORT: "1" }).PORT).toBe(1)
        expect(validateEnvironment({ PORT: "65535" }).PORT).toBe(65535)
    })

    it.each(["abc", "0", "65536", "-1", "80.5", "3000abc", " 3000"])(
        "recusa PORT inválida e cita a variável: %s",
        (value) => {
            expect(() => validateEnvironment({ PORT: value })).toThrow(`PORT inválida: "${value}"`)
        },
    )

    it("recusa NODE_ENV fora dos valores permitidos e cita a variável", () => {
        expect(() => validateEnvironment({ NODE_ENV: "staging" })).toThrow(
            'NODE_ENV inválida: "staging"',
        )
    })

    it("explica o motivo quando PORT é inválida", () => {
        expect(() => validateEnvironment({ PORT: "abc" })).toThrow(
            'PORT inválida: "abc" (inteiro de 1 a 65535)',
        )
    })

    it("explica o motivo quando NODE_ENV é inválida", () => {
        expect(() => validateEnvironment({ NODE_ENV: "staging" })).toThrow(
            'NODE_ENV inválida: "staging" (development, test ou production)',
        )
    })

    it("lista todas as variáveis inválidas de uma vez", () => {
        expect(() => validateEnvironment({ PORT: "abc", NODE_ENV: "staging" })).toThrow(
            /PORT inválida: "abc".*NODE_ENV inválida: "staging"/s,
        )
    })

    it("ignora variáveis que não são da aplicação", () => {
        expect(() => validateEnvironment({ PATH: "/usr/bin", HOME: "/home" })).not.toThrow()
    })
})

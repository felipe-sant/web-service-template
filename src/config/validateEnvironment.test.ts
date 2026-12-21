import { describe, expect, it } from "vitest"
import validateEnvironment from "./validateEnvironment.js"

const VALID_ENVIRONMENT = { NODE_ENV: "test" }

describe("validateEnvironment", () => {
    it("aceita valores válidos de PORT e NODE_ENV", () => {
        const environment = validateEnvironment({ PORT: "8080", NODE_ENV: "production" })

        expect(environment.PORT).toBe(8080)
        expect(environment.NODE_ENV).toBe("production")
    })

    it("usa a porta 3000 quando PORT está ausente", () => {
        expect(validateEnvironment(VALID_ENVIRONMENT).PORT).toBe(3000)
    })

    it("usa a porta 3000 quando PORT está vazia", () => {
        expect(validateEnvironment({ ...VALID_ENVIRONMENT, PORT: "" }).PORT).toBe(3000)
    })

    it.each(["development", "test", "production"])("aceita NODE_ENV %s", (value) => {
        expect(validateEnvironment({ NODE_ENV: value }).NODE_ENV).toBe(value)
    })

    it("recusa NODE_ENV ausente e explica o que é aceito", () => {
        expect(() => validateEnvironment({})).toThrow(
            "NODE_ENV ausente (development, test ou production)",
        )
    })

    it("recusa NODE_ENV vazia como ausente", () => {
        expect(() => validateEnvironment({ NODE_ENV: "" })).toThrow(
            "NODE_ENV ausente (development, test ou production)",
        )
    })

    it("usa o nível de log log quando LOG_LEVEL está ausente ou vazia", () => {
        expect(validateEnvironment(VALID_ENVIRONMENT).LOG_LEVEL).toBe("log")
        expect(validateEnvironment({ ...VALID_ENVIRONMENT, LOG_LEVEL: "" }).LOG_LEVEL).toBe("log")
    })

    it.each(["error", "warn", "log", "debug", "verbose"])("aceita LOG_LEVEL %s", (value) => {
        expect(validateEnvironment({ ...VALID_ENVIRONMENT, LOG_LEVEL: value }).LOG_LEVEL).toBe(
            value,
        )
    })

    it.each(["info", "ERROR", "fatal", "trace"])("recusa LOG_LEVEL inválida: %s", (value) => {
        expect(() => validateEnvironment({ ...VALID_ENVIRONMENT, LOG_LEVEL: value })).toThrow(
            `LOG_LEVEL inválida: "${value}" (error, warn, log, debug ou verbose)`,
        )
    })

    it("aceita os limites da faixa de portas", () => {
        expect(validateEnvironment({ ...VALID_ENVIRONMENT, PORT: "1" }).PORT).toBe(1)
        expect(validateEnvironment({ ...VALID_ENVIRONMENT, PORT: "65535" }).PORT).toBe(65535)
    })

    it.each(["abc", "0", "65536", "-1", "80.5", "3000abc", " 3000"])(
        "recusa PORT inválida e cita a variável: %s",
        (value) => {
            expect(() => validateEnvironment({ ...VALID_ENVIRONMENT, PORT: value })).toThrow(
                `PORT inválida: "${value}"`,
            )
        },
    )

    it("recusa NODE_ENV fora dos valores permitidos e cita a variável", () => {
        expect(() => validateEnvironment({ NODE_ENV: "staging" })).toThrow(
            'NODE_ENV inválida: "staging"',
        )
    })

    it("explica o motivo quando PORT é inválida", () => {
        expect(() => validateEnvironment({ ...VALID_ENVIRONMENT, PORT: "abc" })).toThrow(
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
        expect(() =>
            validateEnvironment({ ...VALID_ENVIRONMENT, PATH: "/usr/bin", HOME: "/home" }),
        ).not.toThrow()
    })
})

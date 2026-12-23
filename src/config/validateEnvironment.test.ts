import { describe, expect, it } from "vitest"
import validateEnvironment from "./validateEnvironment.js"

const VALID_DATABASE_URL = "postgresql://usuario:senha@localhost:5432/banco"
const VALID_ENVIRONMENT = { NODE_ENV: "test", DATABASE_URL: VALID_DATABASE_URL }
const DATABASE_URL_RULE =
    "URL postgresql:// ou postgres://, como postgresql://usuario:senha@localhost:5432/banco"

describe("validateEnvironment", () => {
    it("aceita valores válidos de PORT e NODE_ENV", () => {
        const environment = validateEnvironment({
            PORT: "8080",
            NODE_ENV: "production",
            DATABASE_URL: VALID_DATABASE_URL,
        })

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
        expect(validateEnvironment({ ...VALID_ENVIRONMENT, NODE_ENV: value }).NODE_ENV).toBe(value)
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

    it("usa nenhuma origem de CORS quando CORS_ORIGINS está ausente ou vazia", () => {
        expect(validateEnvironment(VALID_ENVIRONMENT).CORS_ORIGINS).toEqual([])
        expect(
            validateEnvironment({ ...VALID_ENVIRONMENT, CORS_ORIGINS: "" }).CORS_ORIGINS,
        ).toEqual([])
    })

    it("lê a lista de origens separada por vírgula e apara os espaços", () => {
        const environment = validateEnvironment({
            ...VALID_ENVIRONMENT,
            CORS_ORIGINS: " https://app.exemplo.com , http://localhost:5173 ",
        })

        expect(environment.CORS_ORIGINS).toEqual([
            "https://app.exemplo.com",
            "http://localhost:5173",
        ])
    })

    it.each([
        "*",
        "app.exemplo.com",
        "ftp://app.exemplo.com",
        "https://app.exemplo.com/caminho",
        "https://app.exemplo.com/",
        "https://app.exemplo.com,",
        "https://a.com,,https://b.com",
        "https://a.com, *",
    ])("recusa CORS_ORIGINS inválida: %s", (value) => {
        expect(() => validateEnvironment({ ...VALID_ENVIRONMENT, CORS_ORIGINS: value })).toThrow(
            `CORS_ORIGINS inválida: "${value}" (lista separada por vírgula de origens http ou https, sem caminho, como https://app.exemplo.com)`,
        )
    })

    it("usa 10000 ms de prazo de desligamento quando SHUTDOWN_TIMEOUT_MS está ausente ou vazia", () => {
        expect(validateEnvironment(VALID_ENVIRONMENT).SHUTDOWN_TIMEOUT_MS).toBe(10000)
        expect(
            validateEnvironment({ ...VALID_ENVIRONMENT, SHUTDOWN_TIMEOUT_MS: "" })
                .SHUTDOWN_TIMEOUT_MS,
        ).toBe(10000)
    })

    it("aceita SHUTDOWN_TIMEOUT_MS inteiro positivo", () => {
        expect(
            validateEnvironment({ ...VALID_ENVIRONMENT, SHUTDOWN_TIMEOUT_MS: "2500" })
                .SHUTDOWN_TIMEOUT_MS,
        ).toBe(2500)
    })

    it.each(["0", "-5", "abc", "1.5", "10s", " 100"])(
        "recusa SHUTDOWN_TIMEOUT_MS inválida: %s",
        (value) => {
            expect(() =>
                validateEnvironment({ ...VALID_ENVIRONMENT, SHUTDOWN_TIMEOUT_MS: value }),
            ).toThrow(
                `SHUTDOWN_TIMEOUT_MS inválida: "${value}" (inteiro positivo, em milissegundos)`,
            )
        },
    )

    it.each([
        ["development", true],
        ["test", true],
        ["production", false],
    ])("liga a documentação por padrão conforme o ambiente: %s", (nodeEnv, expected) => {
        expect(validateEnvironment({ ...VALID_ENVIRONMENT, NODE_ENV: nodeEnv }).DOCS_ENABLED).toBe(
            expected,
        )
        expect(
            validateEnvironment({ ...VALID_ENVIRONMENT, NODE_ENV: nodeEnv, DOCS_ENABLED: "" })
                .DOCS_ENABLED,
        ).toBe(expected)
    })

    it.each([
        ["production", "true", true],
        ["development", "false", false],
        ["test", "false", false],
    ])("usa o valor definido em DOCS_ENABLED: %s %s", (nodeEnv, value, expected) => {
        expect(
            validateEnvironment({ ...VALID_ENVIRONMENT, NODE_ENV: nodeEnv, DOCS_ENABLED: value })
                .DOCS_ENABLED,
        ).toBe(expected)
    })

    it.each(["yes", "1", "TRUE", "False", " true"])("recusa DOCS_ENABLED inválida: %s", (value) => {
        expect(() => validateEnvironment({ ...VALID_ENVIRONMENT, DOCS_ENABLED: value })).toThrow(
            `DOCS_ENABLED inválida: "${value}" (true ou false)`,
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

    describe("DATABASE_URL", () => {
        it.each(["postgresql://usuario:senha@localhost:5432/banco", "postgres://localhost/banco"])(
            "aceita DATABASE_URL %s",
            (value) => {
                expect(
                    validateEnvironment({ NODE_ENV: "test", DATABASE_URL: value }).DATABASE_URL,
                ).toBe(value)
            },
        )

        it.each([undefined, ""])(
            "recusa DATABASE_URL ausente (%s) e explica o formato",
            (value) => {
                expect(() =>
                    validateEnvironment({ NODE_ENV: "test", DATABASE_URL: value }),
                ).toThrow(`DATABASE_URL ausente (${DATABASE_URL_RULE})`)
            },
        )

        it.each([
            "mysql://usuario:senha@localhost:3306/banco",
            "http://localhost:5432/banco",
            "texto qualquer",
            "postgresql://",
            "postgresql:///banco",
        ])("recusa DATABASE_URL inválida e explica o formato: %s", (value) => {
            expect(() => validateEnvironment({ NODE_ENV: "test", DATABASE_URL: value })).toThrow(
                `DATABASE_URL inválida (${DATABASE_URL_RULE})`,
            )
        })

        it("não repete a senha, o usuário nem o servidor de DATABASE_URL inválida", () => {
            const secretUrl = "mysql://usuario-secreto:senha-falsa-marcante@servidor-x:5432/banco"

            expect(() =>
                validateEnvironment({ NODE_ENV: "test", DATABASE_URL: secretUrl }),
            ).toThrow(
                expect.objectContaining({
                    message: expect.not.stringMatching(
                        /senha-falsa-marcante|usuario-secreto|servidor-x/,
                    ),
                }),
            )
        })
    })
})

import { afterEach, describe, expect, it, vi } from "vitest"
import createLogger from "./createLogger.js"

function captureOutput(): () => string[] {
    const lines: string[] = []
    const capture = (chunk: string | Uint8Array): boolean => {
        lines.push(String(chunk))
        return true
    }
    vi.spyOn(process.stdout, "write").mockImplementation(capture)
    vi.spyOn(process.stderr, "write").mockImplementation(capture)
    return () => lines
}

describe("createLogger", () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    it("escreve cada linha como JSON", () => {
        const readLines = captureOutput()

        createLogger("log").log({ method: "GET", statusCode: 200 }, "HTTP")

        const [line] = readLines()
        const parsed = JSON.parse(line ?? "")
        expect(parsed.level).toBe("log")
        expect(parsed.context).toBe("HTTP")
        expect(parsed.message).toEqual({ method: "GET", statusCode: 200 })
    })

    it.each([
        ["error", ["error"]],
        ["warn", ["error", "warn"]],
        ["log", ["error", "warn", "log"]],
        ["debug", ["error", "warn", "log", "debug"]],
        ["verbose", ["error", "warn", "log", "debug", "verbose"]],
    ] as const)("com LOG_LEVEL %s registra só os níveis %j", (level, expected) => {
        const readLines = captureOutput()
        const logger = createLogger(level)

        logger.error("e")
        logger.warn("w")
        logger.log("l")
        logger.debug("d")
        logger.verbose("v")

        const levels = readLines().map((line) => JSON.parse(line).level)
        expect(levels).toEqual(expected)
    })
})

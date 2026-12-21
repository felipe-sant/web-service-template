import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import scheduleForcedExit from "./scheduleForcedExit.js"

class ExitCalled extends Error {}

function interruptOnExit(): never {
    throw new ExitCalled()
}

describe("scheduleForcedExit", () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
        vi.restoreAllMocks()
        process.removeAllListeners("SIGTERM")
        process.removeAllListeners("SIGINT")
    })

    it.each(["SIGTERM", "SIGINT"] as const)(
        "encerra o processo com código 1 se o desligamento passar do prazo após %s",
        (signal) => {
            const exit = vi.spyOn(process, "exit").mockImplementation(interruptOnExit)
            scheduleForcedExit(5000)

            process.emit(signal)
            vi.advanceTimersByTime(4999)
            expect(exit).not.toHaveBeenCalled()
            expect(() => vi.advanceTimersByTime(1)).toThrow(ExitCalled)

            expect(exit).toHaveBeenCalledWith(1)
        },
    )

    it("não encerra o processo antes de receber um sinal", () => {
        const exit = vi.spyOn(process, "exit").mockImplementation(interruptOnExit)
        scheduleForcedExit(100)

        vi.advanceTimersByTime(10_000)

        expect(exit).not.toHaveBeenCalled()
    })
})

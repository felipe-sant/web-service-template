import type { EventEmitter } from "node:events"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import scheduleForcedExit from "./scheduleForcedExit.js"

type SignalEvents = Pick<EventEmitter, "listeners" | "removeListener">
type SignalListeners = ReturnType<SignalEvents["listeners"]>

class ExitCalled extends Error {}

function interruptOnExit(): never {
    throw new ExitCalled()
}

const SIGNALS = ["SIGTERM", "SIGINT"] as const
const processEvents: SignalEvents = process

function snapshotListeners(): Map<string, SignalListeners> {
    return new Map(SIGNALS.map((signal) => [signal, processEvents.listeners(signal)]))
}

describe("scheduleForcedExit", () => {
    let listenersBefore: Map<string, SignalListeners>

    beforeEach(() => {
        listenersBefore = snapshotListeners()
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
        vi.restoreAllMocks()
        for (const signal of SIGNALS) {
            const original = listenersBefore.get(signal) ?? []
            for (const listener of processEvents.listeners(signal)) {
                if (!original.includes(listener)) {
                    processEvents.removeListener(signal, listener)
                }
            }
        }
    })

    it.each(SIGNALS)(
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

    it("não segura o processo vivo enquanto espera o prazo", () => {
        const setTimeoutSpy = vi.spyOn(globalThis, "setTimeout")
        scheduleForcedExit(5000)

        process.emit("SIGTERM")

        const timer: NodeJS.Timeout | undefined = setTimeoutSpy.mock.results[0]?.value
        expect(timer?.hasRef()).toBe(false)
    })
})

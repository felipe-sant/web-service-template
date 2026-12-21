const SHUTDOWN_SIGNALS = ["SIGTERM", "SIGINT"] as const
const FORCED_EXIT_CODE = 1

function scheduleForcedExit(timeoutMs: number): void {
    for (const signal of SHUTDOWN_SIGNALS) {
        process.once(signal, () => {
            setTimeout(() => process.exit(FORCED_EXIT_CODE), timeoutMs).unref()
        })
    }
}

export default scheduleForcedExit

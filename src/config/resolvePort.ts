import DEFAULT_PORT from "./defaultPort.js"

const HIGHEST_PORT = 65535
const DIGITS_ONLY = /^\d+$/

function resolvePort(environment: NodeJS.ProcessEnv): number {
    const rawPort = environment.PORT
    if (rawPort === undefined || rawPort === "") {
        return DEFAULT_PORT
    }
    const port = Number(rawPort)
    if (!DIGITS_ONLY.test(rawPort) || port < 1 || port > HIGHEST_PORT) {
        throw new Error(`PORT inválida: "${rawPort}"`)
    }
    return port
}

export default resolvePort

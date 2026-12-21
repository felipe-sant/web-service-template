const ORIGIN_SEPARATOR = ","
const ALLOWED_PROTOCOLS = ["http:", "https:"]

function isOrigin(candidate: string): boolean {
    try {
        const url = new URL(candidate)
        return ALLOWED_PROTOCOLS.includes(url.protocol) && url.origin === candidate
    } catch {
        return false
    }
}

function parseCorsOrigins(value: unknown): unknown {
    if (value === undefined || value === "") {
        return []
    }
    if (typeof value !== "string") {
        return value
    }
    const origins = value.split(ORIGIN_SEPARATOR).map((origin) => origin.trim())
    return origins.every(isOrigin) ? origins : value
}

export default parseCorsOrigins

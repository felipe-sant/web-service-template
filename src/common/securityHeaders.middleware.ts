import type { IncomingMessage, ServerResponse } from "node:http"
import helmet, { contentSecurityPolicy } from "helmet"

const DOCS_PATH_PREFIX = "/docs"
const UPGRADE_INSECURE_REQUESTS = "upgrade-insecure-requests"

type RequestWithUrl = IncomingMessage & { originalUrl: string }

type SecurityHeaders = (
    request: RequestWithUrl,
    response: ServerResponse,
    next: (error?: unknown) => void,
) => void

function isDocsRoute(url: string): boolean {
    const path = url.split("?")[0] ?? ""
    return path.startsWith(DOCS_PATH_PREFIX)
}

function createSecurityHeaders(): SecurityHeaders {
    const strict = helmet()
    const docs = helmet({
        contentSecurityPolicy: {
            directives: {
                ...contentSecurityPolicy.getDefaultDirectives(),
                [UPGRADE_INSECURE_REQUESTS]: null,
            },
        },
    })
    return (request, response, next) => {
        const headers = isDocsRoute(request.originalUrl) ? docs : strict
        headers(request, response, next)
    }
}

export default createSecurityHeaders

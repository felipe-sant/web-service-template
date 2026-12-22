import { Controller, Get } from "@nestjs/common"
import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import configureApp from "@/common/configureApp.js"

const SIGNALS = ["SIGTERM", "SIGINT"] as const

type Gate = { opened: Promise<void>; open: () => void }

function createGate(): Gate {
    const gate: Partial<Gate> = {}
    gate.opened = new Promise<void>((resolve) => {
        gate.open = resolve
    })
    return { opened: gate.opened, open: gate.open ?? (() => undefined) }
}

let requestArrived = createGate()
let releaseRequest = createGate()

@Controller("slow")
class SlowController {
    @Get()
    async respond(): Promise<{ done: true }> {
        requestArrived.open()
        await releaseRequest.opened
        return { done: true }
    }
}

async function startApp(): Promise<{ app: INestApplication; baseUrl: string }> {
    const testingModule = await Test.createTestingModule({
        controllers: [SlowController],
    }).compile()
    const app = testingModule.createNestApplication()
    configureApp(app)
    await app.listen(0)
    return { app, baseUrl: await app.getUrl() }
}

describe("desligamento", () => {
    let app: INestApplication | undefined

    beforeEach(() => {
        requestArrived = createGate()
        releaseRequest = createGate()
    })

    afterEach(async () => {
        releaseRequest.open()
        await app?.close()
        app = undefined
    })

    it("liga os ganchos de desligamento para SIGTERM e SIGINT", async () => {
        const before = SIGNALS.map((signal) => process.listenerCount(signal))

        const started = await startApp()
        app = started.app

        const after = SIGNALS.map((signal) => process.listenerCount(signal))
        expect(after).toEqual(before.map((count) => count + 1))
    })

    it("termina a requisição em andamento e recusa novas conexões ao fechar", async () => {
        const started = await startApp()
        app = started.app
        const inFlight = fetch(`${started.baseUrl}/api/v1/slow`, {
            headers: { connection: "close" },
        })
        await requestArrived.opened

        const closing = started.app.close()
        await vi.waitFor(() => expect(started.app.getHttpServer().listening).toBe(false))
        const newConnection = await fetch(`${started.baseUrl}/api/v1/slow`).then(
            () => "conectou",
            () => "recusou",
        )
        releaseRequest.open()

        const response = await inFlight
        expect(response.status).toBe(200)
        expect(await response.json()).toEqual({ done: true })
        expect(newConnection).toBe("recusou")
        await closing
    })
})

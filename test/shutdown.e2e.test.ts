import { Controller, Get } from "@nestjs/common"
import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import { afterEach, describe, expect, it } from "vitest"
import configureApp from "@/common/configureApp.js"

const SLOW_REQUEST_MS = 300
const SIGNALS = ["SIGTERM", "SIGINT"] as const

@Controller("slow")
class SlowController {
    @Get()
    async respond(): Promise<{ done: true }> {
        await new Promise((resolve) => setTimeout(resolve, SLOW_REQUEST_MS))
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

    afterEach(async () => {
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
        const inFlight = fetch(`${started.baseUrl}/slow`, {
            headers: { connection: "close" },
        })
        await new Promise((resolve) => setTimeout(resolve, 50))

        const closing = started.app.close()
        await new Promise((resolve) => setTimeout(resolve, 20))
        const newConnection = fetch(`${started.baseUrl}/slow`).then(
            () => "conectou",
            () => "recusou",
        )

        const response = await inFlight
        expect(response.status).toBe(200)
        expect(await response.json()).toEqual({ done: true })
        expect(await newConnection).toBe("recusou")
        await closing
    })
})

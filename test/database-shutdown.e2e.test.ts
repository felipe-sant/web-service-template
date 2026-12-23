import { Controller, Get } from "@nestjs/common"
import type { INestApplication } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { Test } from "@nestjs/testing"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { PrismaModule } from "@/common/database/prisma.module.js"
import configureApp from "@/common/configureApp.js"
import validateEnvironment from "@/config/validateEnvironment.js"
import { PrismaClient } from "@/generated/prisma/client.js"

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
let events: string[] = []

@Controller("slow")
class SlowController {
    @Get()
    async respond(): Promise<{ done: true }> {
        requestArrived.open()
        await releaseRequest.opened
        events.push("requisição terminou")
        return { done: true }
    }
}

describe("fechamento da conexão com o banco", () => {
    let app: INestApplication | undefined

    beforeEach(() => {
        requestArrived = createGate()
        releaseRequest = createGate()
        events = []
    })

    afterEach(async () => {
        releaseRequest.open()
        await app?.close()
        app = undefined
    })

    it("fecha a conexão com o banco só depois da requisição em andamento terminar", async () => {
        const testingModule = await Test.createTestingModule({
            imports: [
                ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
                PrismaModule,
            ],
            controllers: [SlowController],
        }).compile()
        app = testingModule.createNestApplication()
        configureApp(app)
        const prisma = app.get(PrismaClient)
        vi.spyOn(prisma, "$disconnect").mockImplementation(async () => {
            events.push("conexão fechada")
        })
        await app.listen(0)
        const inFlight = fetch(`${await app.getUrl()}/api/v1/slow`, {
            headers: { connection: "close" },
        })
        await requestArrived.opened

        const closing = app.close()
        await vi.waitFor(() => expect(app?.getHttpServer().listening).toBe(false))
        releaseRequest.open()

        const response = await inFlight
        await closing
        expect(response.status).toBe(200)
        expect(events).toEqual(["requisição terminou", "conexão fechada"])
    })
})

import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { HealthModule } from "@/modules/health/health.module.js"

describe("GET /health", () => {
    let app: INestApplication

    beforeEach(async () => {
        const testingModule = await Test.createTestingModule({
            imports: [HealthModule],
        }).compile()
        app = testingModule.createNestApplication()
        await app.init()
    })

    afterEach(async () => {
        await app.close()
    })

    it("responde 200 com o status ok quando o serviço está no ar", async () => {
        const response = await request(app.getHttpServer()).get("/health")

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ status: "ok" })
    })
})

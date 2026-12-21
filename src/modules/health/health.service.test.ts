import { Test } from "@nestjs/testing"
import { describe, expect, it } from "vitest"
import { HealthService } from "./health.service.js"

describe("HealthService", () => {
    it("informa o status ok quando o serviço está no ar", async () => {
        const testingModule = await Test.createTestingModule({
            providers: [HealthService],
        }).compile()

        const healthService = testingModule.get(HealthService)

        expect(healthService.check()).toEqual({ status: "ok" })
    })
})

import createTestDatabase from "@test/support/createTestDatabase.js"
import { describe, expect, it } from "vitest"

describe("banco de teste", () => {
    it("sobe um banco em memória que responde a uma consulta", async () => {
        const database = await createTestDatabase()

        const rows = await database.prisma.$queryRaw`SELECT 1 AS resultado`
        await database.close()

        expect(rows).toEqual([{ resultado: 1 }])
    })
})

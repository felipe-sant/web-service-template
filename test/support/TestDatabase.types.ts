import type { PrismaClient } from "@/generated/prisma/client.js"

type TestDatabase = {
    prisma: PrismaClient
    close: () => Promise<void>
}

export default TestDatabase

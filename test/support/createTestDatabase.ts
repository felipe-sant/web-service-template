import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { PGlite } from "@electric-sql/pglite"
import { PrismaPGlite } from "pglite-prisma-adapter"
import { PrismaClient } from "@/generated/prisma/client.js"
import type TestDatabase from "./TestDatabase.types.js"

const MIGRATIONS_DIRECTORY = join(process.cwd(), "prisma", "migrations")
const MIGRATION_FILE = "migration.sql"

function readMigrationScripts(): string[] {
    return readdirSync(MIGRATIONS_DIRECTORY, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .toSorted()
        .map((name) => readFileSync(join(MIGRATIONS_DIRECTORY, name, MIGRATION_FILE), "utf8"))
}

async function createTestDatabase(): Promise<TestDatabase> {
    const database = new PGlite()
    for (const script of readMigrationScripts()) {
        await database.exec(script)
    }
    const prisma = new PrismaClient({ adapter: new PrismaPGlite(database) })
    return {
        prisma,
        close: async () => {
            await prisma.$disconnect()
            await database.close()
        },
    }
}

export default createTestDatabase

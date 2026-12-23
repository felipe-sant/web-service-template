import { existsSync } from "node:fs"
import { defineConfig } from "prisma/config"

const ENV_FILE = ".env"
const GENERATE_ONLY_URL = "postgresql://generate:generate@localhost:5432/generate"

if (existsSync(ENV_FILE)) {
    process.loadEnvFile(ENV_FILE)
}

const config = defineConfig({
    schema: "prisma/schema.prisma",
    migrations: {
        path: "prisma/migrations",
    },
    datasource: {
        url: process.env.DATABASE_URL ?? GENERATE_ONLY_URL,
    },
})

export default config

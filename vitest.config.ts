import { defineConfig } from "vitest/config"

const TEST_DATABASE_URL = "postgresql://test:test@127.0.0.1:5432/test_sem_conexao"

const config = defineConfig({
    resolve: {
        tsconfigPaths: true,
    },
    test: {
        env: {
            DATABASE_URL: TEST_DATABASE_URL,
        },
    },
})

export default config

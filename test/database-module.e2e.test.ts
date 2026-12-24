import { Inject, Injectable, Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { Test } from "@nestjs/testing"
import { describe, expect, it } from "vitest"
import { PrismaModule } from "@/common/database/prisma.module.js"
import validateEnvironment from "@/config/validateEnvironment.js"
import { PrismaClient } from "@/generated/prisma/client.js"

@Injectable()
class DatabaseConsumer {
    constructor(@Inject(PrismaClient) readonly prisma: PrismaClient) {}
}

@Module({
    providers: [DatabaseConsumer],
})
class ConsumerModule {}

describe("módulo do banco", () => {
    it("entrega o cliente do banco a um módulo que não importa o PrismaModule", async () => {
        const testingModule = await Test.createTestingModule({
            imports: [
                ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
                PrismaModule,
                ConsumerModule,
            ],
        }).compile()

        const consumer = testingModule.get(DatabaseConsumer, { strict: false })

        expect(consumer.prisma).toBe(testingModule.get(PrismaClient))
        await testingModule.close()
    })
})

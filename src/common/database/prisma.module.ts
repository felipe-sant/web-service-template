import { Global, Module } from "@nestjs/common"
import type { OnApplicationShutdown } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { PrismaClient } from "@/generated/prisma/client.js"
import type EnvironmentVariables from "@/config/EnvironmentVariables.js"
import createPrismaClient from "./createPrismaClient.js"

@Global()
@Module({
    providers: [
        {
            provide: PrismaClient,
            inject: [ConfigService],
            useFactory: (configService: ConfigService<EnvironmentVariables, true>): PrismaClient =>
                createPrismaClient(configService.get("DATABASE_URL", { infer: true })),
        },
    ],
    exports: [PrismaClient],
})
class PrismaModule implements OnApplicationShutdown {
    constructor(private readonly prisma: PrismaClient) {}

    async onApplicationShutdown(): Promise<void> {
        await this.prisma.$disconnect()
    }
}

export { PrismaModule }

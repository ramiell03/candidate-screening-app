import { Injectable, OnModuleInit } from '@nestjs/common'
import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon'
import fetch from 'node-fetch';
globalThis.fetch = fetch as any;

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {

  constructor() {
    const adapter = new PrismaNeon({
      connectionString: process.env.DATABASE_URL,
    })

    super({ adapter })
  }

  async onModuleInit() {
    await this.$connect()
  }
}
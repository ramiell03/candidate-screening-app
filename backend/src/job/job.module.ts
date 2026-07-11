import { Module } from '@nestjs/common';
import { JobController } from './job.controller';
import { JobsService } from './job.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [JobController],
  providers: [JobsService],
})
export class JobsModule {}
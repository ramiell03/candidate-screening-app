import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { CandidateModule } from './candidate/candidate.module';
import { ResumeModule } from './resume/resume.module';
import { JobsModule } from './job/job.module';
import { RecruiterModule } from './recruiter/recruiter.module';
import { AIModule } from './ai/ai.module';

@Module({
    imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    PrismaModule,

    AuthModule,

    CandidateModule,

    ResumeModule,

    JobsModule,

    RecruiterModule,

    AIModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

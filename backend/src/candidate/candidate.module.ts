import { Module } from '@nestjs/common';
import { CandidateController } from './candidate.controller';
import { CandidateService } from './candidate.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AIModule } from 'src/ai/ai.module';


@Module({

imports:[
PrismaModule,
AIModule
],

controllers:[
CandidateController
],

providers:[
CandidateService
]

})

export class CandidateModule {}
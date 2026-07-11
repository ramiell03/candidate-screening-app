import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AIController } from './ai.controller';
import { AIService } from './ai.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [ConfigModule, HttpModule],
  controllers: [AIController],
  providers: [AIService],
  exports: [AIService],
})
export class AIModule {}
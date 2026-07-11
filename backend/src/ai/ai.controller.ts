import { Controller, Get } from '@nestjs/common';

@Controller('ai')
export class AIController {

  @Get('health')
  health() {
    return {
      status: 'AI Service Ready',
    };
  }

}
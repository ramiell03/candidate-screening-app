import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  Patch,
} from '@nestjs/common';

import { JobsService } from './job.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { CreateJobDto } from '../auth/dto/create-job.dto';
import { UpdateJobDto } from '../auth/dto/update-job.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Jobs')
@Controller('jobs')
export class JobController {
  constructor(
    private readonly jobsService: JobsService,
  ) {}

  // Public
  @Get()
  findAll() {
    return this.jobsService.findAll();
  }

  // Public - Filter by city/location
  @Get('nearby/:city')
  findNearby(@Param('city') city: string) {
    return this.jobsService.findNearbyJobs(city);
  }

  // Public
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jobsService.findOne(id);
  }

  // Recruiter
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RECRUITER')
  create(
    @Req() req: any,
    @Body() dto: CreateJobDto,
  ) {
    return this.jobsService.create(req.user.sub, dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RECRUITER')
  update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateJobDto,
  ) {
    return this.jobsService.update(
      req.user.sub,
      id,
      dto,
    );
  }

  // Recruiter manual close/deactivate
  @Patch(':id/close')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RECRUITER')
  close(
    @Req() req: any,
    @Param('id') id: string,
  ) {
    return this.jobsService.deactivateJob(
      req.user.sub,
      id,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RECRUITER')
  remove(
    @Req() req: any,
    @Param('id') id: string,
  ) {
    return this.jobsService.remove(
      req.user.sub,
      id,
    );
  }
}
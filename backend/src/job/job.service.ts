import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { PrismaService } from '../prisma/prisma.service';
import { CreateJobDto } from '../auth/dto/create-job.dto';
import { UpdateJobDto } from '../auth/dto/update-job.dto';

@Injectable()
export class JobsService {
  constructor(private prisma: PrismaService) {}

  async create(
    recruiterId: string,
    dto: CreateJobDto,
  ) {
    return this.prisma.job.create({
      data: {
        recruiterId,
        ...dto,
      },
    });
  }

  async findAll() {
    return this.prisma.job.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    return job;
  }

  async update(
    recruiterId: string,
    id: string,
    dto: UpdateJobDto,
  ) {
    const job = await this.findOne(id);

    if (job.recruiterId !== recruiterId) {
      throw new ForbiddenException();
    }

    return this.prisma.job.update({
      where: { id },
      data: dto,
    });
  }

  async remove(
    recruiterId: string,
    id: string,
  ) {
    const job = await this.findOne(id);

    if (job.recruiterId !== recruiterId) {
      throw new ForbiddenException();
    }

    await this.prisma.job.delete({
      where: { id },
    });

    return {
      message: 'Job deleted successfully',
    };
  }

  async findNearbyJobs(city: string) {
    return this.prisma.job.findMany({
      where: { 
        isActive: true,
        city: city,
      },
    });
  }

  // Automated Deadline Check (Runs daily at midnight)
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleExpiredJobs() {
    await this.prisma.job.updateMany({
      where: {
        deadline: { lt: new Date() },
        isActive: true,
      },
      data: { isActive: false },
    });
  }

  // Recruiter manual closure
  async deactivateJob(recruiterId: string, id: string) {
    const job = await this.findOne(id);
    if (job.recruiterId !== recruiterId) {
      throw new ForbiddenException();
    }

    return this.prisma.job.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
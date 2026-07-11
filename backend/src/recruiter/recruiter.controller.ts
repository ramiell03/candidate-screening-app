import {
  Controller,
  Get,
  Put,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import { RecruiterService } from './recruiter.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UpdateRecruiterDto } from '../auth/dto/update-recruiter.dto';
import { ApiTags } from '@nestjs/swagger';


@Controller('recruiter')
@ApiTags('Recruiters')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('RECRUITER')
export class RecruiterController {
  constructor(
    private readonly recruiterService: RecruiterService,
  ) {}

  @Get('profile')
  getProfile(@Req() req: any) {
    return this.recruiterService.getProfile(req.user.sub);
  }

  @Put('profile')
  updateProfile(
    @Req() req: any,
    @Body() dto: UpdateRecruiterDto,
  ) {
    return this.recruiterService.updateProfile(
      req.user.sub,
      dto,
    );
  }
}
import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
  Req,
  UploadedFile,
  Post,
  UseInterceptors,
} from '@nestjs/common';

import { CandidateService } from './candidate.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { UpdateProfileDto } from '../auth/dto/update-profile.dto';

import { FileInterceptor } from '@nestjs/platform-express';

import { resumeStorage } from 'src/common/multer.config';

import { UploadResumeDto } from 'src/auth/dto/upload.dto';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';



@Controller('candidate')
@ApiTags('Candidates')
@ApiConsumes('multipart/form-data')
export class CandidateController {


  constructor(
    private readonly candidateService: CandidateService
  ) {}



  // ============================
  // PROTECTED PROFILE ROUTES
  // ============================


  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(
    @Req() req:any
  ){

    return this.candidateService.getProfile(
      req.user.sub
    );

  }



  @Put('profile')
  @UseGuards(JwtAuthGuard)
  updateProfile(
    @Req() req:any,
    @Body() dto:UpdateProfileDto
  ){

    return this.candidateService.updateProfile(
      req.user.sub,
      dto
    );

  }



  // ============================
  // GUEST AI RESUME CHECK
  // ============================


  @Post('resume-check')
  @UseInterceptors(
    FileInterceptor('resume',{
      storage:resumeStorage,
    })
  )
  async resumeCheck(
    @UploadedFile() file:Express.Multer.File,
    @Body() body:UploadResumeDto
  ){

    return this.candidateService.checkResume(
      file.path,
      body.jobDescription,
      Number(body.yearsExperience),
      body.education,
      body.jobTitle,
      body.jobId
    );

  }



  // ============================
  // AUTHENTICATED APPLICATION
  // ============================


  @Post('upload-resume')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('resume',{
      storage:resumeStorage,
    })
  )
  async uploadResume(

    @Req() req:any,

    @UploadedFile()
    file:Express.Multer.File,

    @Body()
    body:UploadResumeDto

  ){

    return this.candidateService.processAndSaveResume(

      req.user.sub,

      body.jobId,

      file.path,

      body.jobDescription,

      Number(body.yearsExperience),

      body.education,

      body.jobTitle

    );

  }

}
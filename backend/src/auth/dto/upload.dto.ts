import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsString,
} from 'class-validator';

export class UploadResumeDto {

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  jobId!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  jobDescription!: string;
  
  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  yearsExperience!: number;

  @ApiProperty()
  @IsNotEmpty()
  education!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  jobTitle!: string;
}
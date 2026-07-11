import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsDateString,
  IsNotEmpty,
  IsNumber,
} from 'class-validator';

export class CreateJobDto {

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title!: string;
  
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  company!: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  employmentType?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  requirements!: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  responsibilities?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  salary?: string;

  @ApiProperty()
  @IsOptional()
  @IsDateString()
  deadline?: Date;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  city?: string;
}

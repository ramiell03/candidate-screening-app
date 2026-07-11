import { ApiProperty } from '@nestjs/swagger';
import {
 IsOptional,
 IsString,
 IsNumber
} from 'class-validator';


export class UpdateProfileDto {

@ApiProperty()
@IsOptional()
@IsString()
bio?:string;

@ApiProperty()
@IsOptional()
@IsString()
location?:string;


@IsOptional()
@IsString()
education?:string;


@IsOptional()
@IsNumber()
yearsExperience?:number;


}
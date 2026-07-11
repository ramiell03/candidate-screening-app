import { ApiProperty } from '@nestjs/swagger';
import {
IsOptional,
IsString
} from 'class-validator';


export class UpdateRecruiterDto {

@ApiProperty()
@IsOptional()
@IsString()
companyName?:string;

@ApiProperty()
@IsOptional()
@IsString()
companyWebsite?:string;

@ApiProperty()
@IsOptional()
@IsString()
companyDescription?:string;

@ApiProperty()
@IsOptional()
@IsString()
position?:string;


}
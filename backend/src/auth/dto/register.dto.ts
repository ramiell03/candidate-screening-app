import {
    IsEmail,
    IsEnum,
    IsOptional,
    IsString,
    Matches,
    MinLength,
} from 'class-validator';

import { Role } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {

    @ApiProperty()
    @IsString()
    @MinLength(3)
    name!: string;

    @ApiProperty()
    @IsEmail()
    email!: string;

    @ApiProperty()
    @IsString()
    @MinLength(8)

    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/,
        {
            message:
                'Password must contain uppercase, lowercase, number and special character',
        },
    )
    password!: string;

    @ApiProperty()
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiProperty()
    @IsOptional()
@IsEnum(Role)
role: Role = Role.CANDIDATE;
}
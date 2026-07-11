import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';


export enum TwoFactorMethod {

    AUTHENTICATOR = 'AUTHENTICATOR',

    EMAIL = 'EMAIL',

}


export class Setup2FADto {

@ApiProperty()
@IsEnum(TwoFactorMethod)
method: TwoFactorMethod = TwoFactorMethod.EMAIL;


}
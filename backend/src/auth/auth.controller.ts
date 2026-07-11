import { Controller, Post, UseInterceptors, UploadedFile, Body, Get, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Roles } from './decorators/roles.decorator';
import { RolesGuard } from './guards/role.guard';
import { Setup2FADto } from './dto/setup-2fa.dto';
import { ApiTags } from '@nestjs/swagger';


@Controller('auth')
@ApiTags('Authentication')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

@Post('register')
register(

    @Body() dto: RegisterDto,

) {

    return this.authService.register(dto);

}

@Post('login')
login(

    @Body() dto: LoginDto,

) {

    return this.authService.login(dto);

}

@Get('profile')
@UseGuards(JwtAuthGuard)
getProfile(
  @Req() req:any,
){

  return req.user;

}

@Get('candidate-area')
@UseGuards(
    JwtAuthGuard,
    RolesGuard
)
@ Roles('CANDIDATE')
candidateArea(){

    return {
        message:
        'Welcome candidate'
    };

}

@Get('admin-area')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
adminArea(){

    return {
        message: 'Admin only'
    };

}

@Post('2fa/setup')
@UseGuards(JwtAuthGuard)
setup2FA(
  @Req() req,
  @Body() dto: Setup2FADto,
){

  return this.authService.setup2FA(
    req.user,
    dto.method,
  );

}

@Post('2fa/verify')
@UseGuards(JwtAuthGuard)
verify2FA(
  @Req() req,
  @Body('code') code: string,
) {

  return this.authService.verify2FA(
    req.user,
    code,
  );

}
}
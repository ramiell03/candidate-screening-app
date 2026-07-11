import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service'; 
import { EmailService } from './email.service.js'; 
import * as bcrypt from 'bcrypt';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';
import { RegisterDto, LoginDto,} from './dto';
import { JwtPayload, AuthResponse, } from '../interfaces';
import { TwoFactorMethod } from './dto/setup-2fa.dto';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService, 
    private jwtService: JwtService,
    private emailService: EmailService 
  ) {}

  async register(
    dto:RegisterDto,
    profilePicUrl?:string,
){
const existingUser =
await this.prisma.user.findUnique({

where:{
email:dto.email
}
});

if(existingUser){
throw new ConflictException(
'Email already exists'
);

}

const passwordHash =
await bcrypt.hash(dto.password,12);

const role =
dto.role ?? Role.CANDIDATE;

const user =
await this.prisma.user.create({

data:{
name:dto.name,
email:dto.email,
phone:dto.phone,
passwordHash,
profilePicUrl,
role,
// Automatically create candidate profile

candidateProfile:
role === Role.CANDIDATE?
{
create:{}
}:
undefined,

// Automatically create recruiter profile
recruiterProfile:
role === Role.RECRUITER?
{
create:{
companyName:"",
}}:
undefined
}});
return {
message:
'Account created successfully',
user:{
id:user.id,
name:user.name,
email:user.email,
role:user.role
}};}

async login(dto: LoginDto) {

  const user =
    await this.prisma.user.findUnique({
      where: {
        email: dto.email,
      },
    });


  if (!user) {
    throw new UnauthorizedException(
      'Invalid credentials',
    );
  }


  if (!user.isActive) {
    throw new ForbiddenException(
      'Account disabled',
    );
  }


  if (
    user.lockedUntil &&
    user.lockedUntil > new Date()
  ) {
    throw new ForbiddenException(
      'Account temporarily locked',
    );
  }


  const valid =
    await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );


  if (!valid) {

    const attempts =
      user.failedAttempts + 1;


    await this.prisma.user.update({

      where:{
        id:user.id,
      },

      data:{
        failedAttempts: attempts,

        lockedUntil:
          attempts >= 5
          ? new Date(
              Date.now() +
              15 * 60 * 1000,
            )
          : null,
      },

    });


    throw new UnauthorizedException(
      'Invalid credentials',
    );
  }


  // Reset failed attempts
  await this.prisma.user.update({

    where:{
      id:user.id,
    },

    data:{
      failedAttempts:0,
      lockedUntil:null,
    },

  });



  const payload = {

    sub:user.id,

    email:user.email,

    role:user.role,

  };


  const accessToken =
    this.jwtService.sign(
      payload,
      {
        expiresIn:'15m',
      },
    );


  const refreshToken =
    this.jwtService.sign(
      payload,
      {
        expiresIn:'7d',
      },
    );


  // Save refresh token
  await this.prisma.user.update({

    where:{
      id:user.id,
    },

    data:{
      refreshToken,
    },

  });



  return {

    accessToken,

    refreshToken,

    user:{
      id:user.id,
      email:user.email,
      role:user.role,
    },

  };

}

async setup2FA(
user:any,
method: TwoFactorMethod,
){

const secret =
speakeasy.generateSecret({
name:`ATS Platform (${user.email})`
});

await this.prisma.user.update({
  where:{
    id:user.sub
  },
  data:{
    secret2fa: secret.base32,
    twoFactorMethod: method,
  }
});

if(method==="AUTHENTICATOR"){
const qrCode =
await QRCode.toDataURL(
secret.otpauth_url!
);

return {
method,
qrCode,
secret:
secret.base32

};
}

if(method==="EMAIL"){
const code =
Math.floor(
100000 +
Math.random()*900000
)
.toString();
await this.prisma.user.update({

where:{
id:user.id
},
data:{
twoFactorCode:code,
twoFactorExpiry:
new Date(
Date.now()+5*60*1000
)}
});
await this.emailService.send2FACode(
user.email,
code
);

return {
method,
message:
"Verification code sent by email"
};
}}

async verify2FA(
  user: any,
  code: string,
) {

  const dbUser = await this.prisma.user.findUnique({
    where:{
      id:user.sub,
    },
  });

  if (!dbUser) {
    throw new UnauthorizedException(
      'User not found',
    );
  }

  if (
    dbUser.twoFactorMethod === 
    TwoFactorMethod.AUTHENTICATOR
  ) {
    return speakeasy.totp.verify({
      secret: dbUser.secret2fa!,
      encoding:'base32',
      token:code,
      window:1,

    });
  }
  if (
    dbUser.twoFactorMethod === 
    TwoFactorMethod.EMAIL
  ) {
    const valid =
      dbUser.twoFactorCode === code &&
      dbUser.twoFactorExpiry! > new Date();
    if(valid){

      await this.prisma.user.update({
        where:{
          id:dbUser.id,
        },

        data:{
          twoFactorCode:null,
          twoFactorExpiry:null,
          is2faEnabled:true,
        },
      });
    }
    return valid;
  }
  return false;
}
}
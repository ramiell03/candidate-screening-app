import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { EmailService } from './email.service';
import { JwtStrategy } from './strategies/jwt.strategy';

import { PrismaModule } from '../prisma/prisma.module';
import { RolesGuard } from './guards/role.guard';


@Module({

imports: [

    PrismaModule,

    ConfigModule,

    PassportModule.register({
        defaultStrategy: 'jwt',
    }),

    JwtModule.registerAsync({

        imports:[ConfigModule],

        inject:[ConfigService],

        useFactory:(config:ConfigService)=>({

            secret:
                config.get<string>('JWT_SECRET')!,

            signOptions:{
                expiresIn:'15m',
            },

        }),

    }),

],


controllers:[
    AuthController,
],


providers:[
    AuthService,
    EmailService,
    JwtStrategy,
    RolesGuard,
],


exports:[
    AuthService,
],


})

export class AuthModule {}
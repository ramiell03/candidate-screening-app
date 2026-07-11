// src/main.ts

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  SwaggerModule,
  DocumentBuilder,
} from '@nestjs/swagger';

import {
  ValidationPipe
} from '@nestjs/common';

import 'dotenv/config';

import { neonConfig } from '@neondatabase/serverless';
import ws from 'ws';

neonConfig.webSocketConstructor = ws;


async function bootstrap() {

const app = await NestFactory.create(AppModule);


// CORS
app.enableCors({
  origin:'*',
  methods:
  'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
});


// Validation
app.useGlobalPipes(
 new ValidationPipe({
  whitelist:true,
  forbidNonWhitelisted:true,
  transform:true,
 })
);


// =======================
// SWAGGER CONFIG
// =======================

const config =
new DocumentBuilder()

.setTitle(
'CareerSync ATS API'
)

.setDescription(
'AI-powered Resume Screening and Candidate Ranking Platform API'
)

.setVersion('1.0')

.addBearerAuth(
{
 type:'http',
 scheme:'bearer',
 bearerFormat:'JWT',
},
'JWT-auth'
)

.build();

const document =
SwaggerModule.createDocument(
app,
config
);

SwaggerModule.setup(
'api',
app,
document,
{
 swaggerOptions:{
   persistAuthorization:true,
 }
}
);

const port =
process.env.PORT || 3000;


await app.listen(
port,
'0.0.0.0'
);


console.log(
`Application running on ${await app.getUrl()}`
);

}
bootstrap();
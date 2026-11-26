import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { resolve } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api', { exclude: [] });
  app.enableCors({ origin: (config.get<string>('WEB_ORIGIN') ?? 'http://localhost:3000').split(','), credentials: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useStaticAssets(resolve(config.get('UPLOAD_DIR') ?? './uploads'), { prefix: '/uploads' });

  // OpenAPI spec: source for the shared TS types now and the Flutter/Dart models later.
  const doc = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('PawsLK API').setVersion('0.1').addBearerAuth().build());
  SwaggerModule.setup('api/docs', app, doc, { jsonDocumentUrl: 'api/openapi.json' });

  await app.listen(config.get('PORT') ?? 4000);
}
bootstrap();

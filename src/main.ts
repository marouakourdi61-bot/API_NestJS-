import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';


async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.useGlobalInterceptors(new LoggingInterceptor());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,

      exceptionFactory: (errors) => {
        return new BadRequestException({
          statusCode: 400,
          message: 'Erreur de validation',
          errors: errors.map((error) => ({
            champ: error.property,
            messages: Object.values(error.constraints ?? {}),
          })),
        })
      }
    }),
  );


  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();

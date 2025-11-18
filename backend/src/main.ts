import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as express from 'express';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { TrpcService } from './trpc/trpc.service';
import { TrpcRouter } from './trpc/trpc-router.provider';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Enable CORS for frontend
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  });

  // Get tRPC services
  const trpcService = app.get(TrpcService);
  const trpcRouter = app.get(TrpcRouter);

  // Setup tRPC middleware
  app.use(
    '/trpc',
    createExpressMiddleware({
      router: trpcRouter.appRouter,
      createContext: trpcService.createContext,
    }),
  );

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🚀 Backend server is running on http://localhost:${port}`);
  console.log(`📡 tRPC endpoint: http://localhost:${port}/trpc`);
}

bootstrap();

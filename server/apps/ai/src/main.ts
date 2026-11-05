import { NestFactory } from '@nestjs/core';
import { AiModule } from './ai.module.js';
import { InterceptorInterceptor } from '@libs/shared/interceptor/interceptor.js';
import { InterceptorExceptionFilter } from '@libs/shared/interceptor/exceptionFilter.js';
import { Config } from "@en/config";

async function bootstrap() {
  const app = await NestFactory.create(AiModule);
  app.useGlobalInterceptors(new InterceptorInterceptor());
  app.useGlobalFilters(new InterceptorExceptionFilter());
  await app.listen(Config.ports.ai ?? 3001);

}
await bootstrap();

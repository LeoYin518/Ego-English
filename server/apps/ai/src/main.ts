import { NestFactory } from '@nestjs/core';
import { AiModule } from './ai.module.js';
import { InterceptorInterceptor } from '@libs/shared/interceptor/interceptor.js';
import { InterceptorExceptionFilter } from '@libs/shared/interceptor/exceptionFilter.js';
import { Config } from "@en/config";
import { VersioningType } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AiModule);
  app.useGlobalInterceptors(new InterceptorInterceptor());
  app.useGlobalFilters(new InterceptorExceptionFilter());
  app.setGlobalPrefix("ai");
  // 版本号，枚举 URI 表示版本号加在 URL 上面
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  });
  await app.listen(Config.ports.ai ?? 3001);

}
await bootstrap();

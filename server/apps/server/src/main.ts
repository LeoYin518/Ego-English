import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { InterceptorInterceptor } from '@libs/shared/interceptor/interceptor.js';
import { InterceptorExceptionFilter } from '@libs/shared/interceptor/exceptionFilter.js';
import { Config } from "@en/config";
import { VersioningType } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalInterceptors(new InterceptorInterceptor());
  app.useGlobalFilters(new InterceptorExceptionFilter());
  app.setGlobalPrefix("api");
  // 版本号，枚举 URI 表示版本号加在 URL 上面
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  });
  await app.listen(Config.ports.server ?? 3000);
}
await bootstrap();

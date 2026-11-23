import { Module, Global } from '@nestjs/common';
import { SharedService } from './shared.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ResponseModule } from './response/response.module.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MinioModule } from './minio/minio.module.js';
import { PayModule } from './pay/pay.module.js';
import { EmailModule } from './email/email.module.js';
import { BullModule } from '@nestjs/bullmq';

@Global()
@Module({
  providers: [SharedService],
  exports: [SharedService, PrismaModule, ResponseModule, JwtModule, ConfigModule, MinioModule, PayModule, EmailModule],
  imports: [PrismaModule, ResponseModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        global: true,
        secret: configService.get('SECRET_KEY'), //秘钥
        signOptions: { expiresIn: 1800 }, //10秒过期 方便测试
      }),
    }),
    MinioModule,
    PayModule,
    EmailModule,
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST'),
          port: Number(configService.get('REDIS_PORT'),)
        }
      })
    })
  ],
})
export class SharedModule { }

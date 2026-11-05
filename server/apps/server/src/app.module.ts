import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UserModule } from './user/user.module.js';
import { SharedModule } from '@libs/shared';

@Module({
  imports: [UserModule, SharedModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

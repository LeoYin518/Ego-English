import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UserModule } from './user/user.module.js';
import { SharedModule } from '@libs/shared';
import { WordBookModule } from './word-book/word-book.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [UserModule, SharedModule, WordBookModule, AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

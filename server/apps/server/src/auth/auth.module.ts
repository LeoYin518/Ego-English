import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { SharedModule } from '@libs/shared';

@Module({
  imports: [SharedModule],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule { }

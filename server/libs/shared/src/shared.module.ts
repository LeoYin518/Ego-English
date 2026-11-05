import { Module, Global } from '@nestjs/common';
import { SharedService } from './shared.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ResponseModule } from './response/response.module.js';
  
@Global()
@Module({
  providers: [SharedService],
  exports: [SharedService, PrismaModule, ResponseModule],
  imports: [PrismaModule, ResponseModule],
})
export class SharedModule {}

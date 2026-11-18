import { Module } from '@nestjs/common';
import { PayService } from './pay.service.js';
import { PayController } from './pay.controller.js';
import { SocketModule } from '../socket/socket.module.js';

@Module({
  controllers: [PayController],
  providers: [PayService],
  imports: [SocketModule]
})
export class PayModule { }

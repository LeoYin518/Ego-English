import { Module } from '@nestjs/common';
import { PayService } from './pay.service.js';

@Module({
  providers: [PayService],
  exports: [PayService]
})
export class PayModule { }

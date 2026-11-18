import { Injectable } from '@nestjs/common';
import { CreatePayDto } from '@en/common/pay/index.js';
import { TokenPayload } from '@en/common/user/index.js';
import { PrismaService, ResponseService, PayService as SharedPayService } from '@libs/shared';
import * as nanoid from "nanoid";
import dayjs from 'dayjs';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

@Injectable()
export class PayService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly payService: SharedPayService,
    private readonly configService: ConfigService,
    private readonly response: ResponseService,
  ) { }

  // 创建订单号
  private createTradeNo() {
    const prefix = "BF"; // 订单前缀，可以区分订单来源
    return `${prefix}-${nanoid.nanoid(12)}`
  }

  async create(createPayDto: CreatePayDto, user: TokenPayload) {
    const result = await this.prisma.$transaction(async (tx) => {
      // 1.创建订单，默认状态是未支付，支付宝交易号和支付时间需要等回调
      const outTradeNo = this.createTradeNo();
      tx.paymentRecord.create({
        data: {
          userId: user.userId, // 登录用户ID
          outTradeNo: outTradeNo, // 订单编号
          amount: createPayDto.total_amount, // 支付金额
          subject: createPayDto.subject, // 支付主题
          body: createPayDto.body, // 支付内容
        }
      })
      // 2.调用支付宝 sdk 发起支付
      const expireTime = dayjs().add(1, 'minute')
      const payUrl = this.payService.getAlipaySdk().pageExecute('alipay.trade.page.pay', 'GET', {
        bizContent: {
          out_trade_no: outTradeNo,
          total_amount: createPayDto.total_amount,
          subject: createPayDto.subject,
          body: JSON.stringify(createPayDto.body),
          product_code: "FAST_INSTANT_TRADE_PAY", // 固定
          time_expire: expireTime.format('YYYY-MM-DD HH:mm:ss') // 注意这里不要写错，例如小写 dd
        },
        // 支付成功后会，支付宝会回调这个接口，参数也会传进去
        notify_url: `${this.configService.get<string>('ALIPAY_NOTIFY_URL')!}/api/v1/pay/notify`
      })
      return {
        payUrl, // 返回支付宝支付链接
        timeExpire: expireTime.toDate().getTime() //过期时间，订单倒计时，迎合 el-plus 倒计时组件，所以是时间戳
      }
    })

    return this.response.success(result);
  }

  // 给支付宝返回，并非给前端返回
  notify(req: Request) {
    console.log('支付宝回调参数：', req.body)
    return true;
  }
}

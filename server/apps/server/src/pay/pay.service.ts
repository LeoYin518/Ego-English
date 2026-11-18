import { Injectable } from '@nestjs/common';
import { CreatePayDto } from '@en/common/pay/index.js';
import { TokenPayload } from '@en/common/user/index.js';
import { PrismaService, ResponseService, PayService as SharedPayService } from '@libs/shared';
import * as nanoid from "nanoid";
import dayjs from 'dayjs';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { TradeStatus } from "@libs/shared/generated/prisma/enums.js"
import { SocketGateway } from '../socket/socket.gateway.js';

@Injectable()
export class PayService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly payService: SharedPayService,
    private readonly configService: ConfigService,
    private readonly response: ResponseService,
    private readonly socket: SocketGateway,
  ) { }

  // 创建订单号
  private createTradeNo() {
    const prefix = "BF"; // 订单前缀，可以区分订单来源
    return `${prefix}-${nanoid.nanoid(12)}`
  }

  async create(createPayDto: CreatePayDto, user: TokenPayload) {
    // 判断是否已经购买
    const exists = await this.prisma.courseRecord.findFirst({
      where: {
        userId: user.userId,
        courseId: createPayDto.courseId
      }
    });
    if (exists) {
      return this.response.error(null, '已经购买过了')
    }
    const result = await this.prisma.$transaction(async (tx) => {
      // 1.创建订单，默认状态是未支付，支付宝交易号和支付时间需要等回调
      const outTradeNo = this.createTradeNo();
      await tx.paymentRecord.create({
        data: {
          userId: user.userId, // 登录用户ID
          outTradeNo: outTradeNo, // 订单编号
          amount: createPayDto.total_amount, // 支付金额
          subject: createPayDto.subject, // 支付主题
          body: JSON.stringify(createPayDto.body), // 支付内容
        }
      })
      // 2.调用支付宝 sdk 发起支付
      const expireTime = dayjs().add(1, 'minute')
      const payUrl = this.payService.getAlipaySdk().pageExecute('alipay.trade.page.pay', 'GET', {
        bizContent: {
          out_trade_no: outTradeNo,
          total_amount: createPayDto.total_amount,
          subject: createPayDto.subject,
          // 这个参数可以自定义，传一些有意义的数据，这里是因为后续回调更新数据库需要这个两个ID
          body: JSON.stringify({
            courseId: createPayDto.courseId,
            userId: user.userId
          }),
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
  async notify(req: Request) {
    // 更新支付库 支付时间 + 支付宝交易号 + 支付状态
    await this.prisma.$transaction(async (tx) => {
      const { out_trade_no, trade_no, gmt_payment } = req.body
      const { courseId, userId } = JSON.parse(req.body.body)
      const payRecord = await tx.paymentRecord.update({
        where: {
          outTradeNo: out_trade_no
        },
        data: {
          tradeNo: trade_no,
          tradeStatus: TradeStatus.TRADE_SUCCESS,
          sendPayTime: dayjs(gmt_payment).toDate() // 要求的类型是 Date,所以 toDate 一下
        }
      })
      // 创建我的课程
      await tx.courseRecord.create({
        data: {
          userId,
          courseId,
          isPurchased: true, // 是否购买
          paymentRecordId: payRecord.id, // 支付记录 id，是为了方便查询的
        }
      })
      // SOCKET 通知前端关闭弹框
      this.socket.emitPaymentSuccess(userId);
    })
    return true;
  }
}

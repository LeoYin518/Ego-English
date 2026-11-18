export interface CreatePayDto {
    subject: string; //订单标题
    body: string; //附加信息 可以自定义内容
    total_amount: string; //订单金额
    courseId: string; //课程ID
}

// 后端返回的格式
export interface ResultPay {
    payUrl: string; //支付URL
    timeExpire: number; //过期时间，订单倒计时
}
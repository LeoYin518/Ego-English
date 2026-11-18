import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io'

@WebSocketGateway({
  cors: { origin: '*' }
})
export class SocketGateway {
  @WebSocketServer()
  server: Server;

  // 连接成功后会自动进入该钩子函数，会自动传入 client
  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId // 前端一会儿连接的时候，通过 query 传入的
    if (userId) { // 热更新有时候没有 ID，所以判断一下
      client.join(`user_${userId}`); // 加入到这个房间（否则默认是广播模式，所有用户都能接收到，不合理）
    }
  }

  // 方法名字随便起，支付成功后去通知前端关闭弹框的
  emitPaymentSuccess(userId: string) {
    // 通知房间内的用户，触发事件
    this.server.to(`user_${userId}`).emit('paymentSuccess', userId);
  }
}

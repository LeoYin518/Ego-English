import { io, type Socket } from 'socket.io-client';
import { socketUrl } from '@/api';
import { useUserStore } from '@/stores/user';

let socket: Socket | null = null;

export const useSocket = () => {
    const userStore = useUserStore();
    //连接socket
    const connect = () => {
        const userId = userStore.user?.id;
        if (!userId) return; //没有 userid 不连接
        if (socket) return; //不重复连接
        socket = io(socketUrl, {
            transports: ['websocket'], // 模式，有很多
            autoConnect: true, //是否自动连接
            reconnection: true, //是否自动重连
            reconnectionAttempts: 5, //重连次数
            reconnectionDelay: 1000, //重连时间
            reconnectionDelayMax: 5000, //最大重连时间
            timeout: 20000, //超时时间
            query: {
                userId
            }
        })
        if (import.meta.hot) {
            import.meta.hot.data.socket = socket; // 解决开发环境时 socket = null 的问题，生产没问题
        }
    }

    //断开socket
    const disconnect = () => {
        if (socket) {
            socket.disconnect(); //断开连接
            socket.removeAllListeners(); //移除所有事件监听
            socket = null; //清空socket
            if (import.meta.hot) {
                import.meta.hot.data.socket = null;
            }
        }
    }
    //获取socket
    const getSocket = (): Socket | null => {
        if (socket) return socket
        if (import.meta.hot) return import.meta.hot.data.socket as Socket
        return null
    }

    return {
        connect,
        disconnect,
        getSocket
    }
}
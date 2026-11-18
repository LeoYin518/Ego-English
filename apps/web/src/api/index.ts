import axios from 'axios'
import { useUserStore } from '@/stores/user'
import router from '@/router'
import { refreshTokenApi } from './auth'
import { ElMessage } from 'element-plus'
export const uploadUrl = import.meta.env.DEV ? 'http://192.168.31.74:9000' : 'http://线上地址待定'
export const socketUrl = import.meta.env.DEV ? 'http://localhost:3000' : 'http://线上地址待定'

export const timeout = 50000
let isRefreshing = false;
// 定义一个函数数组，用来存储刷新token前的访问请求
let requestQueue: ((newAccessToken: string) => void)[] = []


// Server 服务接口
export const serverApi = axios.create({
    baseURL: '/api/v1',
    timeout,
})

// 请求拦截器 - 携带 accessToken
serverApi.interceptors.request.use(config => {
    const userStore = useUserStore()
    const accessToken = userStore.getAccessToken
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
})


serverApi.interceptors.response.use(res => {
    return res.data
}, async (error) => {
    if (error.code === "ERR_NETWORK") {
        ElMessage.error("网络异常，请检查网络是否异常")
        return Promise.reject()
    }
    if (error.response.status !== 401) {
        return Promise.reject(error)
    }
    const userStore = useUserStore()
    const { accessToken, refreshToken } = userStore.user?.token || {}
    const originRequest = error.config
    if (!accessToken || !refreshToken) {
        userStore.logout()
        ElMessage.error("登录已过期，请登录")
        router.replace('/')
        return Promise.reject(error)
    }
    if (isRefreshing) {
        return new Promise((reslove) => {
            requestQueue.push((newAccessToken: string) => {
                originRequest.headers.Authorization = `Bearer ${newAccessToken}`
                reslove(serverApi(originRequest))
            })
        })
    }
    // 刷新token
    isRefreshing = true;
    try {
        const newToken = await refreshTokenApi({ refreshToken })
        if (newToken.success) {
            userStore.updateToken(newToken.data!)
        } else {
            userStore.logout()
            ElMessage.error("登录已过期，请登录")
            router.replace('/')
            return Promise.reject(error)
        }
        const newAccessToken = newToken.data!.accessToken;
        requestQueue.forEach(callback => callback(newAccessToken)); // 执行存储请求
        return serverApi(originRequest)
    } catch (error) {
        return Promise.reject(error)
    } finally {
        // 防止网络错误，导致 isRefreshing 无法重置
        requestQueue = []; // 清空队列
        isRefreshing = false; // 重置
    }
})

// =======================================
// AI 服务接口
export const aiApi = axios.create({
    baseURL: '/ai/v1',
    timeout,
})

aiApi.interceptors.response.use(res => {
    return res.data
})

export interface Response<T = any> {
    timestamp: string,
    path: string,
    message: string,
    code: number,
    success: boolean,
    data: T | null
}
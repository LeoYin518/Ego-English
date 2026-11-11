import type { Token } from '@en/common/user'
import axios from 'axios'
import type { Response } from '../index'

export const refreshServer = axios.create({
    baseURL: '/api/v1',
    timeout: 50000,
})

refreshServer.interceptors.response.use(res => {
    return res.data
}, (error) => {
    return Promise.reject(error)
})

// 为什么要单独封装一个刷新token的api?
// 因为刷新token的接口不需要token认证，所以需要单独封装一个刷新token的api
// 能防止死循环
export const refreshTokenApi = (data: Omit<Token, 'accessToken'>) => {
    return refreshServer.post('/user/refresh-token', data) as Promise<Response<Token>>
}
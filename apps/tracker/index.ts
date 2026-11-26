import type { TrackerConfig } from "@en/common/tracker"
import { getFingerprint } from "@/uv"
import { reportEvent } from "@/event"
import { reportError } from "@/error"
import { reportPv } from "@/pv";
import { reportPerformance } from "@/performance";
import { reportFetch } from "@/report";

export class Tracker {
    private config: TrackerConfig;
    private visitorId: string | null = null
    private initPromise: Promise<void> | null = null

    constructor(
        config: TrackerConfig
    ) {
        this.config = config;
        this.init()
    }

    protected async init() {
        if (this.initPromise) return this.initPromise // 确保是同一个 Promise
        // IIFE 立即执行函数
        this.initPromise = (async () => {
            const config = this.config
            this.visitorId = await getFingerprint(config) // 
            reportEvent(this.visitorId!, config) // 上报事件
            reportError(this.visitorId!, config) // 上报错误
            reportPv(this.visitorId!, config) // 上报PV
            reportPerformance(this.visitorId!, config) // 上报性能
        })()
        return this.initPromise
    }

    async setUserId(userId: string) {
        await this.init()
        const url = this.config.baseUrl + this.config.uv.updateApi
        await reportFetch(url, {
            visitorId: this.visitorId,
            userId: userId
        })
    }
}

// const tracker = new Tracker({
//     baseUrl: "/api/v1", // 基础URL
//     uv: {
//         api: '/tracker/uv', // uv上报接口
//         updateApi: '/tracker/update-uv' // uv更新UserId接口
//     },
//     pv: {
//         api: '/tracker/pv' // pv上报接口
//     },
//     event: {
//         api: '/tracker/event' // 事件上报接口
//     },
//     error: {
//         api: '/tracker/error' // 错误上报接口
//     },
//     performance: {
//         api: '/tracker/performance' // 性能上报接口
//     },
// })
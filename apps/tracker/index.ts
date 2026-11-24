import type { TrackerConfig } from "@en/common/tracker"
import { getFingerprint } from "@/uv"
import { reportEvent } from "@/event"
import { reportError } from "@/error"

export class Tracker {
    constructor(
        private readonly config: TrackerConfig
    ) {
        this.init(config)
    }

    protected async init(config: TrackerConfig) {
        await getFingerprint()
        await reportEvent('') // 上报事件
        await reportError('') // 上报错误
    }

    setUserId(userId: string) {

    }
}

const tracker = new Tracker({
    baseUrl: "http://localhost:3000", // 基础URL
    uv: {
        api: 'string', // uv上报接口
        updateApi: 'string' // uv更新UserId接口
    },
    pv: {
        api: 'string' // pv上报接口
    },
    event: {
        api: 'string' // 事件上报接口
    },
    error: {
        api: 'string' // 错误上报接口
    },
    performance: {
        api: 'string' // 性能上报接口
    },
})
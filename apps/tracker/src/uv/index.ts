import type { UvDto } from "@en/common/tracker";
import FingerprintJS from '@fingerprintjs/fingerprintjs'
import { UAParser } from 'ua-parser-js'

// 获取浏览器、设备等信息
export const getBrowserInfo = () => {
    const ua = new UAParser()
    return {
        browser: ua.getBrowser().name,
        os: ua.getOS().name,
        device: ua.getDevice().type || 'desktop',
    }
}

// 获取浏览器指纹
export const getFingerprint = async () => {
    const browserInfo = getBrowserInfo()
    const fp = await FingerprintJS.load()
    const result = await fp.get()
    const body: UvDto = {
        anonymousId: result.visitorId, // 指纹ID
        browser: browserInfo.browser!,
        os: browserInfo.os!,
        device: browserInfo.device,
    }
    // 将 body 上报给后端 
    console.log(body)
}


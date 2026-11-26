import type { PvDto, TrackerConfig } from '@en/common/tracker';
import { report } from '@/report';

const reportView = (visitorId: string, config: TrackerConfig) => {
    const url = config.baseUrl + config.pv.api
    const isHash = window.location.href.includes('#')
    const body: PvDto = {
        visitorId,
        url: window.location.protocol + '//' + window.location.host,
        referrer: document.referrer,
        path: isHash ? '/' + window.location.hash : window.location.pathname,
    }
    report(url, body)
}

export const reportPv = (visitorId: string, config: TrackerConfig) => {
    reportView(visitorId, config)
    //路由两种模式hash history
    window.addEventListener('hashchange', (e) => {
        reportView(visitorId, config)
    })
    //监听history模式 前进和后退，但无法监听 router 的 push 和 replace
    window.addEventListener('popstate', (e) => {
        reportView(visitorId, config)
    })
    //pushState和replaceState
    const originalPushState = history.pushState
    history.pushState = function (...args: Parameters<History['pushState']>) {
        originalPushState.apply(this, args)
        reportView(visitorId, config)
    }
    const originalReplaceState = history.replaceState
    history.replaceState = function (...args: Parameters<History['replaceState']>) {
        originalReplaceState.apply(this, args)
        reportView(visitorId, config)
    }
}

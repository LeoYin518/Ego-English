import type { PvDto } from '@en/common/tracker';

const reportView = (visitorId: string) => {
    const isHash = window.location.href.includes('#')
    const body: PvDto = {
        visitorId,
        url: window.location.protocol + '//' + window.location.host,
        referrer: document.referrer,
        path: isHash ? '/' + window.location.hash : window.location.pathname,
    }
}

export const reportPv = (visitorId: string) => {
    reportView(visitorId)
    //路由两种模式hash history
    window.addEventListener('hashchange', (e) => {
        reportView(visitorId)
    })
    //监听history模式 前进和后退，但无法监听 router 的 push 和 replace
    window.addEventListener('popstate', (e) => {
        reportView(visitorId)
    })
    //pushState和replaceState
    const originalPushState = history.pushState
    history.pushState = function (...args: Parameters<History['pushState']>) {
        originalPushState.apply(this, args)
        reportView(visitorId)
    }
    const originalReplaceState = history.replaceState
    history.replaceState = function (...args: Parameters<History['replaceState']>) {
        originalReplaceState.apply(this, args)
        reportView(visitorId)
    }
}

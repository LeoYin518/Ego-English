export const report = (url: string, body: any) => {
    const blob = new Blob([JSON.stringify(body)], { type: 'application/json' })
    navigator.sendBeacon(url, blob)
}

export const reportFetch = async (url: string, body: any) => {
    const response = await fetch(url, {
        method: 'POST',
        body: JSON.stringify(body),
        keepalive: true, // 类似上面的 navigator.sendBeacon 即使关闭了页面，请求也是可靠的
        headers: {
            'Content-Type': 'application/json'
        }
    })
    return response.json()
}
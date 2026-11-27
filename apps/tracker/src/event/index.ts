import type { EventDto, TrackerConfig } from '@en/common/tracker';
import { report } from '@/report';

export const reportEvent = (visitorId: string, config: TrackerConfig) => {
    const nodeName = 'BUTTON'
    const spanName = 'SPAN'
    const inputName = 'INPUT'
    const url = config.baseUrl + config.event.api
    document.addEventListener('click', (e: MouseEvent) => {
        const target = e.target as HTMLElement
        const sendEvent = () => {
            // getBoundingClientRect() 是浏览器 DOM API，用于获取一个 HTML 元素相对于浏览器视口的位置和尺寸。
            // 它返回一个 DOMRect 对象
            // 这个方法会造成回流与重绘？
            //      回流：元素的位置、尺寸、布局发生变化，需要重新计算布局。
            //      重绘：元素外观发生变化，需要重新绘制。
            //      回流通常比重绘开销更大。
            //      修改 DOM 后立即读取布局信息，可能触发强制同步回流。
            //      getBoundingClientRect() 是读取布局信息，不是每次调用都会触发回流。
            const react = target.getBoundingClientRect()
            const body: EventDto = {
                visitorId,
                event: e.type,
                payload: {
                    x: react.left.toFixed(2) || 0,
                    y: react.top.toFixed(2) || 0,
                    width: react.width.toFixed(2) || 0,
                    height: react.height.toFixed(2) || 0,
                    text: target.textContent,
                },
                url: window.location.href,
            }
            report(url, body)
        }
        if (target.nodeName === nodeName) {
            sendEvent()
        }
        if (target.nodeName === spanName && target.parentElement?.nodeName === nodeName) {
            sendEvent()
        }
    })
}
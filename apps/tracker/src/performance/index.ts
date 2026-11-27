import type { PerformanceDto, TrackerConfig } from '@en/common/tracker';
import { onINP, onCLS } from 'web-vitals'
import { report } from '@/report';

export const reportPerformance = async (visitorId: string, config: TrackerConfig) => {
    // 拼接性能数据的上报地址，visitorId 用于关联本次数据所属的访客。
    const url = config.baseUrl + config.performance.api
    // 时间指标的单位都是毫秒，CLS 是无单位的分数；通常数值越小，体验越好。
    // 注意：这里用 0 初始化，未采集到数据时也会保持 0，分析时不能直接当成体验良好。
    let fp = 0; // 首次绘制：页面开始出现视觉变化，例如绘制背景色。
    let fcp = 0; // 首次内容绘制：首次显示文字、图片等实际内容。
    let inp = 0; // 交互响应：反映点击、触摸、键盘操作后，到下一帧绘制的较慢响应。
    let cls = 0; // 累积布局偏移：衡量元素意外移动的程度，例如图片加载后把按钮挤走。
    let lcp = 0; // 最大内容绘制：首屏内最大的图片或文字块显示出来的时间。
    // 读取浏览器已经记录的绘制条目。这是当前快照，不会持续监听后续绘制。
    // 如果调用过早，FP/FCP 可能还没发生，此时下面的 find 会返回 undefined。
    let performanceEntries = performance.getEntriesByType("paint");
    // paint 条目通过 name 区分首次绘制（FP）和首次内容绘制（FCP）。
    const fpEntry = performanceEntries.find(entry => entry.name === "first-paint");
    const fcpEntry = performanceEntries.find(entry => entry.name === "first-contentful-paint");
    if (fpEntry) {
        // startTime 是相对于当前页面 performance.timeOrigin 的时间，通常可理解为打开页面后的毫秒数。
        // 它不是日期时间戳，也不是执行这段采集代码所花的时间。
        fp = fpEntry.startTime;
    }
    if (fcpEntry) {
        fcp = fcpEntry.startTime;
    }
    // LCP 条目通过观察器异步获取，用 Promise 把回调结果交给后面的 await。
    // Promise 同时返回时间和观察器，便于取到数据后停止监听。
    let lcpPromise = new Promise<{ lcpTime: number, lcpOverser: PerformanceObserver }>((resolve) => {
        let lcpOverser = new PerformanceObserver((entryList) => {
            // 一次回调可能包含多个条目；随着更大的内容出现，浏览器可能更新 LCP 候选。
            for (const entry of entryList.getEntries()) {
                lcp = entry.startTime;
                // Promise 只接受第一次 resolve 的结果，后续 resolve 不会再改变返回值。
                resolve({
                    lcpTime: lcp,
                    lcpOverser
                });
            }
        })
        // buffered: true 表示也接收开始监听之前已记录的 LCP 条目，适合采集代码较晚执行的情况。
        lcpOverser.observe({ type: "largest-contentful-paint", buffered: true });
    })
    // await 仅暂停当前异步函数，不阻塞页面；拿到结果后才会注册下面的 INP、CLS 和上报监听。
    // 若始终没有 LCP 条目，这里会一直等待，后面的采集和上报监听也不会注册。
    const { lcpTime, lcpOverser } = await lcpPromise;
    // 断开观察器以停止监听。注意：当前只取首条 LCP，可能早于最终值；生产采集可考虑 onLCP。
    lcpOverser.disconnect();
    lcp = lcpTime;
    // web-vitals 负责统计页面访问期间的交互，回调中保存最新的 INP 值，供之后统一上报。
    // INP 衡量视觉反馈速度，不等同于接口耗时；用户没有有效交互时，可能不会产生 INP 值。
    // reportAllChanges: true 表示指标变化时也触发回调，而不是只等待最终报告时机。
    onINP((metric) => {
        inp = metric.value;
    }, { reportAllChanges: true });
    // CLS 衡量非用户预期的布局移动；web-vitals 按会话窗口计算，取分数最高的窗口。
    // 例如图片未预留尺寸，加载后把正文推下去，就可能使 CLS 增大。
    onCLS((metric) => {
        cls = metric.value;
    }, { reportAllChanges: true });
    // 页面可见性变化时检查状态；切换标签页、最小化或离开页面等都可能使页面变为 hidden。
    // hidden 不一定代表卸载，但适合作为发送当前已采集数据的时机。
    // once: true 会在首次收到 visibilitychange 后移除监听，不论本次是否进入 hidden 分支。
    window.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            // 将访客标识和当前保存的五个指标组装为上报数据。
            const body: PerformanceDto = {
                visitorId,
                fp,
                fcp,
                lcp,
                inp,
                cls
            }
            // 调用项目封装的上报函数发送数据，具体发送方式由 report 决定。
            report(url, body)
        }

    }, { once: true });
}

# 支付开发流程文档实现计划

> **面向 AI 代理的工作者：** 必需子技能：使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans（内联执行）逐任务实现此计划。步骤使用复选框（`- [ ]`）语法来跟踪进度。

**目标：** 创建 `docs/支付开发流程.md`，完整复盘六次支付宝支付提交，并给出沙箱迁移生产的落地方案和面试问答。

**架构：** 文档按“提交时间线 → 支付时序 → 数据与接口 → 现状边界 → 生产改造 → 上线清单 → 面试问答”组织。代码事实和生产建议分开呈现，避免把待改造能力描述成现状能力。

**技术栈：** Markdown、Vue 3、NestJS、支付宝 SDK、Prisma/PostgreSQL、Socket.IO。

---

### 任务 1：整理提交事实与支付链路

**文件：**
- 读取：`apps/web/src/views/Course/components/Pay.vue`
- 读取：`apps/web/src/api/pay/index.ts`
- 读取：`server/apps/server/src/pay/pay.service.ts`
- 读取：`server/apps/server/src/pay/pay.controller.ts`
- 读取：`server/apps/server/src/socket/socket.gateway.ts`
- 读取：`server/prisma/schema.prisma`
- 创建：`docs/支付开发流程.md`

- [ ] **步骤 1：写入六次提交时间线**

  按 `274a9d2`、`ea0a3b4`、`a2857cb`、`52e271f`、`ba40086`、`d416320` 的顺序，分别记录目标、文件范围、关键逻辑和阶段产物。

- [ ] **步骤 2：写入时序和接口说明**

  描述 `POST /api/v1/pay/create`、支付宝 `alipay.trade.page.pay`、`POST /api/v1/pay/notify`、支付记录/课程记录和 Socket.IO `paymentSuccess` 的调用顺序，并解释浏览器跳转与服务端异步通知的职责差异。

- [ ] **步骤 3：写入数据模型与现状边界**

  结合 `PaymentRecord`、`CourseRecord`、`TradeStatus` 和订单字段，明确当前实现中的沙箱配置、客户端金额、未验签、重复通知、回调信任、Socket 查询参数和事务边界问题。

### 任务 2：补充生产化改造与面试问答

**文件：**
- 修改：`docs/支付开发流程.md`

- [ ] **步骤 1：写入生产配置与安全改造**

  说明如何替换生产 AppID、网关、公钥/私钥和异步通知地址；要求生产 HTTPS 公网回调、密钥托管、回调验签、参数校验、服务端查询商品价格、订单幂等和状态机处理。

- [ ] **步骤 2：写入可靠性、运维和上线清单**

  覆盖重复通知、回调重试、事务提交后通知、断线恢复、Socket 鉴权与 CORS、退款/关单、日志脱敏、告警、灰度订单和验收步骤。

- [ ] **步骤 3：写入分层面试问答**

  至少覆盖支付链路、异步回调、验签、幂等、金额篡改、订单状态、事务、Socket 房间、支付成功但前端断线和沙箱转生产等问题。

### 任务 3：文档自检与验证

**文件：**
- 检查：`docs/支付开发流程.md`

- [ ] **步骤 1：检查提交覆盖和代码事实**

  使用 `rg` 搜索六个提交哈希、接口路径、状态枚举、Socket 事件和生产配置变量，确认正文都出现且名称一致。

- [ ] **步骤 2：检查 Markdown 结构和敏感信息**

  确认标题层级、代码围栏和 Mermaid 语法闭合；确认文档没有复制私钥、API Token、密码或完整数据库凭据。

- [ ] **步骤 3：查看差异并确认工作区状态**

  运行 `git diff --check`、`git diff -- docs/支付开发流程.md` 和 `git status --short`，确认只新增计划、规格和目标文档，没有修改支付实现代码。


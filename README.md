# RTB 实时竞价广告投放平台

> 一个面向面试作品集的**全栈**实时竞价（RTB）广告投放平台：后端在严格的毫秒级内完成「候选检索 → 预算扣减 → 二价计费 → 明细落库」，并把计费事件通过 Kafka 旁路投递给统计 / 对账 / 反作弊消费组；前端提供广告管理、竞价实验室、数据看板与系统监控的 Vue 3 管理控制台。

---

## 一、技术栈

| 分类 | 选型 |
|---|---|
| 后端 | Java 17 · Spring Boot 3.2.5 · MyBatis · Sentinel |
| 数据库 | MySQL 8.0 |
| 缓存 | Redis 7（预算余额 + Lua 原子扣减） |
| 消息 | Kafka 3 单节点 KRaft（`acks=all` + 幂等生产者） |
| 前端 | Vue 3 · TypeScript · Vite · Vue Router · Axios · ECharts |
| 构建 / 测试 | Maven · Vitest · GitHub Actions |
| 本地中间件 | Docker Compose（MySQL / Redis / Kafka） |

---

## 二、平台功能

系统按「投放 → 竞价 → 数据 → 监控」组织，页面与数据来源如下：

| 页面 | 路由 | 功能 | 数据来源 |
|---|---|---|---|
| 广告列表 | `/ads` | 按广告主 / 状态筛选、服务端分页、上下架、删除 | 真实后端 |
| 新建 / 编辑广告 | `/ads/create`、`/ads/:id/edit` | 基础信息、出价、预算、定向条件动态增删 | 真实后端 |
| 广告详情 | `/ads/:id` | 基础信息、定向条件、运行信息 | 真实后端（预算卡片待阶段二） |
| 竞价实验室 | `/bid-lab` | 构造竞价请求，查看胜出广告、二价成交价、候选与耗时 | 真实后端 |
| 系统监控 | `/monitor` | 服务健康、Kafka 三消费组 Lag、暂停 / 恢复消费者 | 真实后端 |
| 数据总览 | `/dashboard` | 指标卡、请求 / 曝光 / 消耗趋势图 | 演示数据（阶段二接统计接口） |
| 竞价明细 | `/data/bids` | 竞价过程、候选数与耗时查询 | 演示数据（阶段二接查询接口） |
| 计费流水 | `/data/billing` | Kafka 对账消费组生成的计费记录 | 演示数据（阶段二接查询接口） |
| 登录 | `/login` | 管理员登录与鉴权 | 规划中（阶段三） |

> 使用演示数据的页面均有明确的「演示数据」标识，不会伪装成真实接口结果。

---

## 三、当前进度

按 [docs/前端需求文档.md](docs/前端需求文档.md) 的阶段划分：

- ✅ **阶段一：可操作 MVP**：广告列表 / 新建 / 编辑 / 详情 / 上下架、竞价实验室、Kafka Lag 与消费者暂停 / 恢复均已接入真实后端。
- 🚧 **阶段二：数据可视化**：数据总览、竞价明细、计费流水目前使用演示数据；待补充统计、明细、计费、预算接口后切换真实数据，并补齐预算管理与自动刷新。
- ⏳ **阶段三：工程化收口**：待接入真实登录鉴权、关键流程 E2E、前后端 Dockerfile / Nginx / 一键 Compose；CI 已覆盖前端 `typecheck` / `test` / `build` 与后端测试。

---

## 四、架构总览

### 4.1 后端竞价链路

```
                       ┌──────────── 主链路（同步，SLA 总预算 1000ms）────────────┐
   流量方 ──POST /bid──► BidController
                              │
                              ▼
                         BidService
        ┌─────────────────────┼───────────────────────────────────┐
        ▼                     ▼                                    ▼
 ① 候选检索           ② 预算扣减(Redis)                   ③ 二价计费(Vickrey)
   ad JOIN ad_target     Lua 原子扣减 daily_budget           胜出者 = 首个预算充足候选
   idx_dim_lookup        超时/失败 → 兜底                    成交价 = min(胜出价, 次高价+最小加价)
        │                     │                                    │
        └─────────┬───────────┴────────────────────────────────────┘
                  ▼
            返回竞价结果（hasAd / winner / payPrice / cost）
                  │
        ┌─────────┴──────────────────────────────────────┐
        ▼                                               ▼
  enqueue → BidDetailBuffer                       publish → Kafka topic: bid_event
  （本地有界队列，异步批量落 bid_log）            （acks=all，不可丢）
                                                        │
                                                        ▼
                  ┌──────── Kafka 旁路消费组（M6：至少一次 + 幂等去重）────────┐
                  ▼                          ▼                            ▼
           hourly-preagg            billing-recon               freq-antifraud
           bid_stat_hourly          billing_event               ad_freq
           （小时级聚合）            （计费流水，不可丢）         （频次反作弊）
           共用 processed_event 做幂等去重（INSERT IGNORE (event_id, grp)）
```

**数据分级（本项目最核心的取舍）**
- **计费事件**走 Kafka，至少一次投递 + `processed_event` 幂等去重，**不可丢**。
- **竞价明细**走本地有界队列（`BidDetailBuffer`），可丢、可采样，**绝不阻塞主链路**。

### 4.2 前后端连接

```text
Vue 3 管理台
    │  /api/*（开发环境由 Vite Proxy 转发；生产环境由 Nginx 同源代理）
    ▼
Spring Boot :8080
    ├── POST /bid                 竞价主链路
    ├── /admin/ad                 广告管理 CRUD
    ├── /admin/kafka/lag          Kafka 消费积压
    ├── /admin/consumer/*         暂停 / 恢复消费者
    └── /actuator/health          服务健康
```

前端所有请求统一走 `web/src/api`，开发环境不依赖 CORS。

---

## 五、核心设计亮点

- **候选检索**：`ad` 保留全表扫描作为基线，`ad_target` 通过 `idx_dim_lookup (dim_type, dim_value, ad_id)` 做多维定向求交；热点 SQL 使用 `MAX_EXECUTION_TIME(800)` + MyBatis `timeout=1` 双重超时保护。
- **预算扣减（M3）**：Redis + Lua 原子完成「校验 → 扣减 → 记消耗」，把超扣压到 0；余额不足回写广告状态。
- **二价竞价（M4，Vickrey）**：成交价 = min(胜出者出价, 次高出价 + 最小加价)，对广告主更友好。
- **超时 + 独立熔断 + 兜底（M5 / M8）**：总预算 1000ms（DB 800ms / Redis 200ms）；DB、Redis 各自独立熔断器（连续失败 5 次 OPEN，冷却 5s 后自愈）；任何依赖故障统一收敛到「兜底广告」，绝不返回空。M8 起熔断实现切换为 Sentinel 慢调用比例模式。
- **Kafka 旁路三消费组（M6）**：`hourly-preagg` / `billing-recon` / `freq-antifraud` 分别做聚合、计费流水、反作弊；手动提交位点 + `processed_event` 幂等去重，保证「至少一次 + 最终只生效一次」。
- **竞价明细异步批量落库（M7）**：`BidDetailBuffer` 使用本地有界队列（容量 1 万，攒 500 条或 200ms 触发一次 `batchUpdate`），可丢可采样，绝不阻塞主链路。
- **超时下沉与状态回写（M9）**：DB 超时下沉到 SQL 层，取消应用级线程池；预算耗尽状态通过本地有界队列批量回写 MySQL。

---

## 六、快速开始

### 前置

- Docker Desktop（建议 ≥ 8GB 内存：MySQL + Kafka + 宿主 JVM 同时跑）
- JDK 17、Maven 3.9+
- Node.js 18+、npm（启动前端管理台）

### 1. 启动中间件

```bash
cd <项目根目录>
docker compose up -d
docker compose ps      # 三个容器 healthy 即可
```
> 默认 `docker-compose.yml` 使用 `rtb2-` 前缀（容器 `rtb2-mysql` / `rtb2-redis` / `rtb2-kafka`，卷 `mysql-data-rtb2` / `kafka-data-rtb2`），避免与本机已有实例端口冲突。

### 2. 建表 + 造数

```bash
docker exec -i rtb2-mysql mysql -uroot rtb < sql/all-schema.sql
docker exec -i rtb2-mysql mysql -uroot rtb < sql/seed-demo.sql
```
- `all-schema.sql`：一次性建好全部 7 张表（含 `idx_dim_lookup` 关键索引），幂等可重跑。
- `seed-demo.sql`：灌入 200 条广告 + 800 条定向条件，定向组合全覆盖，保证演示不会空广告。
- 需要 50 万广告 / 643 万定向的压测数据时，使用 `tools/gen_ad_data.py`。

### 3. 启动后端

```bash
mvn spring-boot:run
# 或先打包再运行：mvn -DskipTests package && java -jar target/rtb-engine-0.1.0-M0.jar
```

### 4. 验证后端

```bash
curl http://127.0.0.1:8080/actuator/health

curl -X POST http://127.0.0.1:8080/bid -H "Content-Type: application/json" \
  -d '{"slotCode":"slot-01","region":"110000","age":28,"gender":1,"categoryCode":"travel"}'
```

期望返回 `code=0`、`hasAd=true`，并带有 `winner`、`payPrice`、`cost` 等字段。

### 5. 启动管理台前端

```bash
cd web
npm install
npm run dev
```

浏览器访问 `http://localhost:5173`。开发服务器会把 `/api` 请求代理到 `http://127.0.0.1:8080`，不需要单独配置 CORS。广告管理、竞价实验室和系统监控连接真实后端；数据总览、竞价明细和计费流水在第一阶段使用有明确标识的演示数据。

> 若 `127.0.0.1:5173` 打不开，请改用 `localhost:5173`（Vite 默认监听 localhost）。

---

## 七、目录结构

```text
rtb/
├── src/                  Spring Boot 后端（竞价主链路、消费组、管理接口）
├── web/                  Vue 3 管理控制台
├── sql/                  建表脚本与演示造数
├── tools/                大数据量造数 / 压测脚本
├── docs/                 前端需求文档
├── docker-compose.yml    本地中间件（MySQL / Redis / Kafka）
└── pom.xml               Maven 构建配置
```

---

## 八、接口一览

### 已实现

| 方法 | 路径 | 说明 |
|---|---|---|
| `POST` | `/bid` | 发起一次实时竞价 |
| `GET` | `/admin/ad` | 广告分页列表 |
| `POST` | `/admin/ad` | 新建广告（含定向） |
| `GET` | `/admin/ad/{id}` | 广告详情（含定向） |
| `PUT` | `/admin/ad/{id}` | 编辑广告 |
| `DELETE` | `/admin/ad/{id}` | 删除广告 |
| `PUT` | `/admin/ad/{id}/status` | 上下架 |
| `GET` | `/admin/kafka/lag?group=...` | 查询消费组 Lag |
| `POST` | `/admin/consumer/pause` | 暂停全部消费者 |
| `POST` | `/admin/consumer/resume` | 恢复全部消费者 |
| `GET` | `/admin/consumer/status` | 查询消费者运行状态 |
| `GET` | `/actuator/health` | 服务健康检查 |

### 阶段二 / 三规划

| 方法 | 路径 | 用途 |
|---|---|---|
| `GET` | `/admin/dashboard/summary` | 总览指标卡 |
| `GET` | `/admin/dashboard/trend` | 请求 / 曝光 / 消耗趋势 |
| `GET` | `/admin/dashboard/top-ads` | 消耗 Top 广告 |
| `GET` | `/admin/bid-log` | 竞价明细分页 |
| `GET` | `/admin/billing` | 计费流水分页 |
| `GET` | `/admin/ad/{id}/budget` | 预算余额与已消耗 |
| `POST` | `/admin/ad/{id}/budget/reset` | 重置当日预算 |
| `GET` | `/admin/target/options` | 定向维度可选值 |
| `POST` | `/auth/login` | 登录并签发 Token |
| `GET` | `/auth/me` | 当前用户信息 |

统一响应格式：

```json
{ "code": 0, "msg": "ok", "data": {}, "wallMs": 12 }
```

---

## 九、已知限制

- 兴趣定向（`dim_type=4`）已有造数，但候选 SQL 尚未使用 `interests` 参与筛选。
- 预算余额查询 / 重置接口未提供，预算耗尽广告暂不能从管理台恢复。
- 数据总览、竞价明细、计费流水仍为演示数据。
- 登录鉴权、E2E、前后端容器化尚未接入。

---

## 十、License

本项目采用 **MIT License**。详见仓库根目录的 [LICENSE](LICENSE) 文件。

Copyright (c) 2026 Dzq-corder。

# RTB 管理平台前端

## 技术栈

Vue 3、TypeScript、Vite、Vue Router、Axios、ECharts。

## 本地启动

先按项目根目录 README 启动 MySQL、Redis、Kafka 和 Spring Boot，然后启动前端：

```bash
cd web
npm install
npm run dev
```

浏览器访问 `http://127.0.0.1:5173`。开发服务器会把 `/api` 请求代理到
`http://127.0.0.1:8080`，不需要单独配置 CORS。

## 页面数据状态

- 广告列表、详情、新建、编辑、上下架、删除：真实后端数据。
- 竞价实验室：真实调用 `POST /bid`。
- 系统监控、Kafka Lag、消费者暂停/恢复：真实后端数据。
- 数据总览、竞价明细、计费流水：第一阶段使用带明确标识的演示数据。

原始交互原型保留在 `RTB广告投放管理平台.html`，仅作为视觉与交互参考。

## 检查命令

```bash
npm run typecheck
npm test
npm run build
```

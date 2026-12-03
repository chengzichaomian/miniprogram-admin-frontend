# Zekun Mini Program Admin

> 小程序托管平台的管理控制台 —— 让宿主 App 能在自己的壳里运行你自己的小程序。
> Vue 3 + Element Plus + Vue Router + vue-i18n + Webpack 5，纯前端单页应用。

```
Zekun · Zekun Mini Program Admin          v1.0.0
```

![总览](docs/screenshots/01-overview.png)

---

## 一、这是什么（什么作用）

一句话：**这是一个「小程序容器平台」的后台管理端**。

企业里常见这样的场景：公司已经有一个原生 App（称之为「宿主应用 / 超级 App」），希望在这几个 App 里嵌一些轻量业务页面（签到、报销、审批……）。
但不可能为每个业务单独提审、发包。于是平台提供一套「小程序运行时 SDK」：

- 业务方用前端技术写「小程序」，由平台托管；
- 宿主 App 集成 SDK 后，就能动态加载这些小程序；
- **本工程就是管理这些关系的控制台**。

平台需要回答三个问题，也正是本工程的三大能力：

| 平台要解决的问题 | 本工程提供的页面 |
| --- | --- |
| 哪些宿主 App 允许运行我的小程序？ | **Host Apps**：宿主应用关联 / 解绑 |
| 宿主 App 怎么接入运行时？ | **Download SDK**：分平台、分版本的 SDK 下载与更新说明 |
| 小程序上架前谁来把关？ | **Application Approval**：提交审核、通过 / 驳回 |

此外还有 **Overview**（工作台概览与当前角色）、**Toolbox**（IDE、Web 转小程序等开发工具入口）、**Approval Records**（内嵌外部子应用的示例页）。

## 二、长什么样（展示效果）

| 页面 | 截图 | 说明 |
| --- | --- | --- |
| 总览 | ![总览](docs/screenshots/01-overview.png) | 4 个统计卡片 + 当前账号的角色位，直观展示权限模型 |
| 宿主应用 | ![宿主应用](docs/screenshots/02-hostapp.png) | 卡片网格 + 分页 + 搜索；右上角 ⋮ 可解绑；虚线上卡片用于新增关联 |
| 关联弹窗 | ![关联弹窗](docs/screenshots/03-associate-dialog.png) | 列出「平台上存在、但我还没关联」的宿主应用，一键关联 |
| SDK 下载 | ![SDK 下载](docs/screenshots/04-sdk.png) | 按平台 Tab 分组，每个版本一张卡片，更新说明支持展开/收起 |
| 开发工具箱 | ![工具箱](docs/screenshots/05-toolbox.png) | IDE、Web 转小程序、SDK 接入、接口文档四个入口 |
| 应用审核 | ![审核](docs/screenshots/06-approval.png) | 待审核列表，支持通过 / 驳回（仅超级管理员可见） |

界面特征：

- **左侧固定导航 + 顶栏 + 内容区**的经典后台三栏布局，宽屏/窄屏都稳定；
- 蓝色主色调（`#0062ff`），圆角卡片 + 轻阴影，与 Element Plus 默认视觉对齐；
- 菜单、按钮都会**跟着权限自动出现/消失**，不需要写 if 判断；
- 未接后端时侧边栏会出现黄色 `MOCK` 标记，一眼区分演示态与真实环境。

## 三、用在哪里（运用场景）

1. **企业超级 App 的小程序生态后台**
   同一个后台同时服务三类人：小程序开发者（关联宿主、下载 SDK）、小程序管理员（维护平台侧数据）、平台超级管理员（审核上下架）。

2. **SaaS 化的「小程序托管」产品**
   `config/*.json` 全部外置在运行时读取，同一份构建产物可以通过改配置部署到不同租户 / 地域（`config/app.json` 中 `brand`、`product`、登录地址、帮助文档链接均可替换）。

3. **前端工程能力的作品集展示**
   本工程刻意保留了完整且克制的前端工程细节，适合用来展示：
   - 请求层抽象（统一出口、CSRF、三套响应协议、错误语义）；
   - 缓存与并发控制（single-flight + TTL）；
   - 配置驱动的路由与菜单（菜单即权限模型）；
   - Webpack 5 构建分层、开发代理、Mock 双通道。

4. **内嵌式子应用管理台**
   `external-view.vue` 演示了「主应用 + iframe 子应用」的集成方式，菜单配置一个路径即可接入已有系统，适合渐进式改造。

## 四、快速开始

```bash
# 1. 安装依赖
npm install

# 2. 启动（默认读取 config/app.json，mock = true 时使用内置演示数据）
npm run dev            # http://localhost:8080

# 3. 生产构建
npm run build          # 产物：index.html + dist/

# 4. 代码检查
npm run lint
```

### 三种联调方式

| 方式 | 操作 | 用途 |
| --- | --- | --- |
| 纯前端 Mock | `config/app.json` 中 `"mock": true` | 无需任何后端，双击/静态服务器即可看到全部界面 |
| 本地接口桩 | 终端 A：`npm run mock` → 终端 B：`npm run dev`（`"mock": false`） | 走真实的 fetch → CSRF → 协议解析链路 |
| 真实后端 | `ZEKUN_API_TARGET=http://your-gateway npm run dev` | 对接真实网关 |

## 五、目录结构

```
miniprogram-admin/
├── build/                     # Webpack 构建分层
│   ├── webpack.base.js        #   公共规则（babel / vue / scss / 资源 / feature flags）
│   ├── webpack.dev.js         #   开发：dev-server + /api 代理
│   └── webpack.prod.js        #   生产：分包 + contenthash + 压缩
├── config/                    # 运行时配置（生产部署后可直接修改，无需重新打包）
│   ├── app.json               #   品牌、登录地址、mock 开关
│   ├── menu.json              #   菜单 + 权限 + 路由来源
│   └── sdk.json               #   SDK 版本与更新说明
├── mock/server.js             # 本地接口桩（真实 HTTP，用于验证完整链路）
├── src/
│   ├── main.js                # 引导流程
│   ├── router.js              # 菜单 → 路由
│   ├── App.vue                # 布局骨架
│   ├── common/                # config / cache / user / permission / mock / constants
│   ├── request/               # context(统一请求) / rewrite(URL 重写) / csrf(Token 缓存)
│   ├── service/               # user / permission / hostapp / approval（接口语义）
│   ├── components/            # app-header / side-menu / page-header / clamp-text
│   ├── views/                 # overview / hostapp / associate-dialog / sdk / toolbox / approval / external-view
│   ├── locale/                # 中英文文案
│   ├── style/                 # 全局样式
│   └── utils/                 # 通用工具
└── docs/
    ├── SEQUENCE.md            # ★ 完整调用时序图（10 张）
    └── screenshots/           # 界面截图
```

> 依赖方向严格单向：`views/components → service → request → fetch`，下层通过 `common/*`（缓存、Mock、常量）复用能力，**没有循环依赖**。

## 六、架构要点

1. **统一请求出口**
   `HttpClient` 一个类收口所有请求：自动注入 CSRF Token、重写请求头与 URL、按三套协议（`resCode` / `responseCode` / `type`）解码并统一抛错。业务层只写「接口语义」。

2. **CSRF 单飞缓存**
   `createCachedTask(task, ttl)` 在 4 分钟内复用结果，并发调用共享同一个 Promise，失败自动失效重试 —— 替代了原先对 lodash.throttle 的依赖，语义更清晰。

3. **菜单即路由即权限**
   `config/menu.json` 中的一项配置同时驱动：侧边栏渲染、路由生成、权限过滤。
   新增页面只需「加一个 `views/xxx.vue` + 在菜单里加一项」，路由文件不用改。

4. **配置外置**
   生产环境通过 `fetch('./config/app.json')` 读取配置，换环境 / 换品牌 / 换网关只改 JSON。

5. **双通道 Mock**
   纯前端 Mock（`common/mock.js`，页面级演示）与真实 HTTP 接口桩（`mock/server.js`，链路级验证）分离，互不干扰。

## 七、完整调用时序图

**详见 [docs/SEQUENCE.md](docs/SEQUENCE.md)**，包含 10 张 Mermaid 时序图：

| # | 场景 | 覆盖模块 |
| --- | --- | --- |
| 1 | 应用启动引导 | main.js → config → user/permission → mount |
| 2 | 登录态校验与 CSRF 单飞缓存 | service → HttpClient → csrf → cache |
| 3 | 当前用户与权限位加载 | common/user、common/permission |
| 4 | 菜单渲染与路由跳转 | menu.json → router → side-menu → 视图 |
| 5 | 已关联宿主应用列表 | hostapp.vue → service → 网关 |
| 6 | 关联新宿主（并行请求取差集） | associate-dialog → 两个接口并行 |
| 7 | SDK 下载页 | 配置驱动 + 文本折叠组件 |
| 8 | 应用审核 | approval.vue → service → 网关 |
| 9 | 内嵌外部子应用 | router → external-view → iframe |
| 10 | 登出与登录失效兜底 | app-header / main.js → 登录页 |

在 VS Code、IDEA 或 GitHub 中打开即可直接渲染（Mermaid 原生支持）。

## 八、接口约定

| 业务 | 方法 | 路径 | 响应协议 |
| --- | --- | --- | --- |
| 当前用户 | GET | `/api/system/v1.0/currentuser` | `{ resCode, result }` |
| CSRF Token | POST | `/api/system/v1.0/csrf` | `{ resCode, result:{ token } }` |
| 权限位 | GET | `/api/system/v1.0/sysparameter?sysparametername=miniprogram_privilege` | `{ resCode, result:{ value } }` |
| 全部宿主 | POST | `/api/miniapp/api/open/hostapp-manager/v1/queryAllHosts` | `{ responseCode, content }` |
| 已关联宿主 | POST | `/api/miniapp/api/open/hostapp-manager/v1/queryAssociatedHosts` | `{ responseCode, content }` |
| 关联 / 解绑 | POST | `.../associateHosts`、`.../dissociateHosts` | `{ responseCode, content }` |
| 审核列表 | POST | `/api/miniapp/api/open/approval/v1/queryApprovalList` | `{ type:'SUCCESS', data }` |
| 审核操作 | POST | `/api/miniapp/api/open/approval/v1/approveApp` | `{ type:'SUCCESS', data }` |
| 登出 | POST | `/api/auth/v1.0/logout` | `{ resCode, result }` |

所有 `/api/**` 由开发代理转发到 `ZEKUN_API_TARGET`。

## 九、二次开发

- **加一个页面**：新建 `src/views/your-page.vue`，在 `config/menu.json` 加 `{ "name": "your-page", "label": "menu.yourPage", "icon": "Grid", "permissions": [] }`，再到 `src/locale/*.js` 补文案。
- **换品牌**：改 `config/app.json` 的 `brand` / `product`。
- **换网关**：改 `ZEKUN_API_TARGET` 或 `mock/server.js`，前端无需改动。
- **新增接口**：在 `src/service/` 对应文件里加一个方法，选好三套协议之一即可。

## 十、License

MIT © Zekun

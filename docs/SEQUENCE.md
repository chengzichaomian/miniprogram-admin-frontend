# Zekun Mini Program Admin · 完整调用时序图

> 本文覆盖工程中**全部跨模块调用链路**：启动引导、CSRF 鉴权、权限与菜单、宿主应用关联、SDK 下载、审核、嵌入外部应用、登出。
> 图中参与者名称与源码目录一一对应，可直接按图定位代码。

## 参与者与源码映射

| 图中名称 | 源码位置 | 职责 |
| --- | --- | --- |
| 浏览器 / 用户 | — | 点击、输入 |
| `index.html` + `dist/*.js` | [src/index.html](../src/index.html) | 单页入口，由 HtmlWebpackPlugin 注入打包产物 |
| `main.js` | [src/main.js](../src/main.js) | 应用引导：注册组件、写入语言 Cookie、挂载应用、登录跳转 |
| `App.vue` | [src/App.vue](../src/App.vue) | 布局骨架：顶栏 + 侧边菜单 + 路由出口 |
| `router` | [src/router.js](../src/router.js) | 由 `config/menu.json` 生成路由表 |
| `side-menu` | [src/components/side-menu.vue](../src/components/side-menu.vue) | 按权限渲染菜单、菜单点击跳转 |
| `app-header` | [src/components/app-header.vue](../src/components/app-header.vue) | 当前用户、角色、登出 |
| 视图 (views/*) | [src/views/](../src/views) | 页面：总览 / 宿主应用 / SDK / 工具箱 / 审核 / 外部应用 |
| `common/config` | [src/common/config.js](../src/common/config.js) | 运行时读取 `config/*.json` |
| `common/user` | [src/common/user.js](../src/common/user.js) | 当前用户缓存（TTL 4min，single-flight） |
| `common/permission` | [src/common/permission.js](../src/common/permission.js) | 权限位缓存与解析 |
| `common/cache` | [src/common/cache.js](../src/common/cache.js) | 单飞 + TTL 缓存器 |
| `service/*` | [src/service/](../src/service) | 接口语义层（user / permission / hostapp / approval） |
| `HttpClient` | [src/request/context.js](../src/request/context.js) | 唯一请求出口：CSRF 注入、URL 重写、协议解码、抛错 |
| `Rewrite` | [src/request/rewrite.js](../src/request/rewrite.js) | 接口前缀重写、多地域域名映射 |
| `csrf cache` | [src/request/csrf.js](../src/request/csrf.js) | CSRF Token 缓存（TTL 4min） |
| 静态服务器 | webpack-dev-server / Nginx | 提供 `index.html`、`dist/`、`config/` |
| 后端网关 | `/api/**` | 系统接口 + 小程序开放接口 |

**三层依赖方向（严格单向，无循环引用）**

```
views / components  →  service  →  request  →  浏览器 fetch
        ↑                 ↑            ↑
     common/*  ←──────────┴────────────┘（cache / mock / constants 被下层复用）
```

---

## 图 1 · 应用启动引导（`main.js` → 挂载）

关键点：**先读配置，再并行取「当前用户 + 权限」，两者都成功才挂载**；任一失败按错误类型分流（登录失效跳登录页 / 其他提示不改路由）。

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户/浏览器
    participant H as index.html
    participant M as main.js
    participant C as common/config
    participant US as common/user
    participant PS as common/permission
    participant W as 窗口/宿主应用

    U->>H: 打开 /index.html
    H-->>M: 执行 dist/runtime + vendor + app.js
    M->>M: 注册全部 Element Plus 图标组件
    M->>W: VueCookie.set('u-locale', locale)<br/>（有主域名时同时写入 .host）
    M->>C: initAppConfig()
    par 并行读取运行时配置
        C->>W: fetch('./config/app.json')
        C->>W: fetch('./config/sdk.json')
    end
    C-->>M: { brand, product, external, mock, sdk[] }
    M->>M: 按 config.mock 调用各 service.enableMock()
    M->>US: getCurrentUser()
    M->>PS: getPermission()
    Note over US,PS: Promise.all 并行<br/>各自命中 TTL 缓存则直接返回
    US-->>M: { userId, userName, tenantName }
    PS-->>M: { superAdmin, superDev, miniProgramAdmin, miniProgramDev }
    M->>M: app.provide('$currentUser' / '$permission' / '$bootstrapConfig')
    M->>M: app.use(i18n / router / ElementPlus)
    M->>H: app.mount('#app') → 渲染 App.vue
    alt 抛错且为登录失效
        M->>W: top.location.href = external.login + '?redirect=当前地址'
    else 其他异常
        M->>U: ElMessage.error(errMsg)
    end
```

---

## 图 2 · 登录态校验与 CSRF Token 的「单飞缓存」

关键点 1：**写请求自动带 CSRF**，业务层完全无感。
关键点 2：`createCachedTask` 让并发调用共享同一个 Promise，4 分钟内复用，失败自动失效重试。

```mermaid
sequenceDiagram
    autonumber
    participant S as service/*（业务调用方）
    participant HC as HttpClient.request()
    participant K as request/csrf
    participant CA as common/cache
    participant UA as service/user
    participant G as 后端网关

    S->>HC: requestJSON / requestCloud / requestBiz
    HC->>HC: needCSRFToken(method, url)?
    Note right of HC: GET 且 Cookie zk.csrf.get.validation=false → 跳过<br/>白名单 csrf/login/captcha → 跳过
    HC->>K: getCSRFToken()
    K->>CA: task()
    alt 缓存未过期（< 4min）
        CA-->>K: 直接返回已缓存 Token
    else 已有并发请求在途
        CA-->>K: 复用同一个 Promise
    else 需要请求
        CA->>UA: fetchCSRFToken()
        UA->>HC: requestJSON('POST', '/api/system/v1.0/csrf')
        HC->>G: POST /api/system/v1.0/csrf
        G-->>HC: { resCode:'0', result:{ token } }
        HC-->>UA: result
        UA-->>CA: token → 写入 { value, time }
        CA-->>K: token
    end
    K-->>HC: token
    HC->>HC: headers['csrf-token'] = token
    HC->>HC: Rewrite.rewriteHeader(headers) / Rewrite.rewriteUrl(url)
    HC->>G: fetch(url, { method, headers, body, credentials:'same-origin' })
    G-->>HC: Response（含 zk-env 头 → 记录运行环境）
    HC->>HC: 按协议解码 + 校验业务码
    alt resCode !== '0'（标准协议）
        HC-->>S: throw data
    else responseCode !== 0（小程序云协议）
        HC-->>S: throw data
    else type !== 'SUCCESS'（业务协议）
        HC-->>S: throw data
    else 成功
        HC-->>S: result / content / data
    end
```

---

## 图 3 · 当前用户与权限位的加载

关键点：权限是**菜单可见性 + 页面操作按钮**的唯一来源；解析规则是 4 位字符串（10/01 均可）。

```mermaid
sequenceDiagram
    autonumber
    participant M as main.js
    participant US as common/user
    participant PS as common/permission
    participant UA as service/user
    participant PA as service/permission
    participant HC as HttpClient
    participant G as 后端网关

    par 当前用户
        M->>US: getCurrentUser()
        US->>UA: UserApi.getCurrentUser()
        UA->>HC: requestJSON('GET', '/api/system/v1.0/currentuser')
        HC->>G: GET /api/system/v1.0/currentuser
        G-->>HC: { resCode:'0', result:{ userName, tenantName } }
        HC-->>UA: result
        UA-->>US: user
        US-->>M: user（写入 4min 缓存）
    and 权限位
        M->>PS: getPermission()
        PS->>PA: PermissionApi.getPrivilege()
        PA->>HC: requestJSON('GET', '/api/system/v1.0/sysparameter?sysparametername=miniprogram_privilege')
        HC->>G: GET sysparameter
        G-->>HC: { resCode:'0', result:{ value:'1010' } }
        HC-->>PA: result
        PA-->>PS: '1010'（写入 4min 缓存）
        PS->>PS: parsePrivilege('1010')
        Note right of PS: 下标 0..3 = superAdmin / superDev /<br/>miniProgramAdmin / miniProgramDev
        PS-->>M: { superAdmin:true, superDev:false, miniProgramAdmin:true, miniProgramDev:false }
    end
    M->>M: app.provide('$permission', permission)
```

---

## 图 4 · 菜单渲染与路由跳转

关键点：**菜单即路由即权限**。`config/menu.json` 一处配置，同时驱动侧边栏、路由表和权限过滤；未指定菜单时为首页。

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant SM as side-menu
    participant R as router
    participant V as RouterView（当前视图）
    participant MN as config/menu.json

    Note over R: 应用加载时
    R->>MN: import menu.json
    loop 遍历每个叶子菜单
        alt views/ 下存在同名 .vue
            R->>R: 注册路由 { path:'/'+name, component: fetch 该视图 }
        else 不存在（配置了 external）
            R->>R: 注册路由 → external-view.vue（iframe）
        end
    end
    R->>R: 追加 /home → overview.vue 与 404 兜底

    SM->>MN: import menu.json
    SM->>SM: visibleMenus = 按 $permission 过滤（permissions 为空 = 所有人可见）
    SM-->>U: 渲染一级菜单 / 二级菜单

    U->>SM: 点击「Host Apps」
    SM->>SM: activeMenu = 'hostapp'
    SM->>R: push({ name:'hostapp', query:{ __menuName:'hostapp' } })
    R->>R: 匹配路由 → 异步加载 views/hostapp.vue
    R->>V: 渲染 <RouterView :key="$route.fullPath">
    V->>V: mounted() → init() 拉取数据（见图 5）

    U->>SM: 刷新页面（带 hash）
    SM->>SM: getUrlParam('__menuName') 恢复高亮
    SM->>R: push 对应菜单，保证刷新后停在原页面
```

---

## 图 5 · 已关联宿主应用列表（分页 / 搜索 / 解绑）

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant V as views/hostapp
    participant A as service/hostapp
    participant HC as HttpClient
    participant MC as common/mock
    participant G as 后端网关

    U->>V: 进入页面
    V->>V: init()
    V->>V: validate()：关键字仅允许中文/字母/数字/下划线
    alt 校验失败
        V-->>U: $message.warning + 清空列表
    end
    V->>V: loading = true
    V->>A: HostAppApi.queryAssociatedHosts({ hostAppName, page, pageSize })
    alt config.mock = true（纯前端 Mock）
        A->>MC: mockDispatch('queryAssociatedHosts')
        MC-->>A: { entries, pagination }
    else 真实后端
        A->>HC: requestCloud('POST', '/api/miniapp/api/open/hostapp-manager/v1/queryAssociatedHosts')
        Note right of HC: 先取 CSRF（图 2）
        HC->>G: POST queryAssociatedHosts
        G-->>HC: { responseCode:0, content:{ entries, pagination } }
        HC-->>A: content
    end
    A-->>V: { entries, pagination }
    V->>V: loading = false；渲染卡片 / el-empty / 分页器

    U->>V: 切换页码 / 每页条数 / 搜索
    V->>V: 更新 query → 再次 init()

    U->>V: 点击卡片「⋮ → Unbind」
    V->>U: $confirm('确认解绑？')
    U->>V: 点击 OK
    V->>A: HostAppApi.dissociateHosts({ hostAppIds:[id] })
    A->>HC: requestCloud('POST', .../dissociateHosts)
    HC->>G: POST
    G-->>HC: { responseCode:0, content:true }
    HC-->>A: true
    A-->>V: true
    V->>U: $message.success('Unbind successfully')
    V->>V: init() 刷新列表
    Note over V: 失败分支 → $message.error('Unbind failed')
```

---

## 图 6 · 关联新宿主应用（并行查询 + 取差集）

关键点：**两个接口并行**，差集运算只展示「可关联」的应用；成功后可继续操作并通知父页面刷新。

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant P as views/hostapp
    participant D as views/associate-dialog
    participant A as service/hostapp
    participant G as 后端网关

    U->>P: 点击「+ Associate a new host app」
    P->>D: $refs.associateDialog.open()
    D->>D: visible = true，清空关键字与表格

    U->>D: 输入关键字后回车（或清空）
    D->>D: loadList() → 正则校验关键字
    D->>D: loading = true
    par 并行请求
        D->>A: queryAllHosts(query)
        A->>G: POST /api/miniapp/api/open/hostapp-manager/v1/queryAllHosts
        G-->>A: { entries: 全部宿主 }
    and
        D->>A: queryAssociatedHosts(query)
        A->>G: POST .../queryAssociatedHosts
        G-->>A: { entries: 已关联宿主 }
    end
    D->>D: tableData = all − associated（按 hostAppId 差集）
    D->>D: loading = false；渲染表格

    U->>D: 点击某个应用行「Associate」
    D->>U: $confirm('确认关联？')
    U->>D: 点击 OK
    D->>A: associateHosts({ hostAppIds:[id] })
    A->>G: POST .../associateHosts
    G-->>A: { responseCode:0 }
    A-->>D: true
    D->>U: $message.success('Associate successfully')
    D->>D: visible = false
    D->>P: $emit('done')
    P->>P: init() 刷新卡片列表（图 5）
    Note over D: 失败分支 → $message.error('Associate failed')，弹窗保持打开
```

---

## 图 7 · SDK 下载页（纯配置驱动，无接口调用）

关键点：SDK 列表来自运行时 `config/sdk.json`，**换版本只改配置，不重新打包**。

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant M as main.js
    participant V as views/sdk
    participant VC as views/sdk-version-card
    participant CT as components/clamp-text
    participant CF as config/sdk.json

    M->>CF: initAppConfig() 读取
    CF-->>M: sdk[]
    M->>M: provide('$bootstrapConfig')
    U->>V: 进入「Download SDK」
    V->>V: sdkList = $bootstrapConfig.sdk
    V->>V: activeId = 第一个平台（Android SDK）
    loop 每个平台 / 每个版本
        V->>VC: <version-card :item :locale>
        VC->>VC: detail = updateDetail[locale] || en_US || zh_CN
        VC->>CT: <clamp-text :text="detail">
        CT->>CT: mounted → 测量 scrollHeight > offsetHeight？
        alt 超过 maxRows 行
            CT-->>U: 显示展开/收起箭头
        end
    end
    U->>CT: 点击箭头
    CT->>CT: expanded 取反 → -webkit-line-clamp: unset / maxRows
    U->>VC: 点击「Download SDK」
    VC->>V: $emit('download', item)
    alt downloadUrl 非空
        V->>U: window.open(downloadUrl)
    else 未配置
        V->>U: $message.warning('Download link is not configured in config/sdk.json')
    end
```

---

## 图 8 · 应用审核（超级管理员）

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant SM as side-menu
    participant V as views/approval
    participant A as service/approval
    participant HC as HttpClient
    participant G as 后端网关

    Note over SM: menu.json 中 admin → approval 的 permissions=['superAdmin']<br/>非超管：菜单不渲染（前端仅做展示层收敛，接口仍需后端校验）
    U->>SM: 展开 Administration → 点击 Application Approval
    SM->>V: 路由跳转 /approval
    V->>A: ApprovalApi.queryList({})
    A->>HC: requestBiz('POST', '/api/miniapp/api/open/approval/v1/queryApprovalList')
    HC->>G: POST（自动带 CSRF）
    G-->>HC: { type:'SUCCESS', data:{ entries } }
    HC-->>A: data
    A-->>V: entries
    V->>U: 表格渲染（PENDING / APPROVED / REJECTED 标签）

    U->>V: 点击 Approve / Reject
    V->>U: $confirm('确认审核？')
    U->>V: 点击 OK
    V->>A: ApprovalApi.approve({ id, approved })
    A->>HC: requestBiz('POST', .../approveApp)
    HC->>G: POST
    G-->>HC: { type:'SUCCESS', data:true }
    HC-->>A: true
    A-->>V: true
    V->>U: $message.success('Approved' / 'Rejected')
    V->>V: init() 刷新列表
```

---

## 图 9 · 内嵌外部子应用（iframe 路由）

关键点：菜单项只写 `external` 路径，路由自动落到 `external-view.vue`，并支持多地域域名映射。

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant SM as side-menu
    participant R as router
    participant EV as views/external-view
    participant AS as utils/assist
    participant IF as 外部子应用

    Note over R: 构建路由表时
    R->>R: menu 'approval-record' 无同名 .vue → 注册 component = external-view<br/>props = { src: menu.external }
    U->>SM: 点击「Approval Records」
    SM->>R: push({ name:'approval-record' })
    R->>EV: 渲染并传入 src='/page/management/approval/record'
    EV->>AS: getMappingHost({ cn:'cn', sg:'sg' })
    Note right of AS: hostname 合法时按一级上下文路径映射<br/>例如 /cn/ → https://cn.host
    AS-->>EV: prefix（可为空串）
    EV->>IF: iframe src = prefix + src
    IF-->>U: 外部页面在右侧内容区内渲染
```

---

## 图 10 · 登出与「登录失效」兜底

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant H as app-header
    participant UA as service/user
    participant HC as HttpClient
    participant M as main.js
    participant W as 登录页

    U->>H: 悬停头像 → 点击 Logout
    H->>UA: UserApi.logout()
    UA->>HC: requestJSON('POST', '/api/auth/v1.0/logout')
    HC->>HC: 先取 CSRF（图 2）
    HC-->>UA: result
    UA-->>H: 成功
    Note right of H: finally 分支保证「无论成功或失败」都会离开
    H->>W: top.location.href = external.login

    Note over M,W: 另一种入口：应用启动阶段或任意接口返回登录失效码
    M->>M: err.isLoginExpired === true
    M->>W: redirectToLogin()<br/>携带 redirect = pathname + search + hash
    W-->>U: 登录后回跳原地址
```

---

## 附：一次典型请求经过的模块顺序（速查）

```
用户操作
  └─ views/xxx.vue            ← 页面状态（loading / 列表 / 分页）
      └─ service/xxx.js       ← 接口语义 + 协议选择（requestJSON / requestCloud / requestBiz）
          └─ request/context  ← CSRF 注入 → 头重写 → URL 重写 → fetch → 协议解码 → 抛错
              ├─ request/csrf ← Token 4min 单飞缓存
              ├─ request/rewrite ← 前缀重写 / 多地域域名
              └─ window.fetch → /api/** → 后端网关
依赖缓存层（common/cache）：当前用户、权限位、CSRF Token 三个热点请求
开发态旁路（common/mock）：config/app.json mock=true 时在 service 层短路，不触达 request 层
```

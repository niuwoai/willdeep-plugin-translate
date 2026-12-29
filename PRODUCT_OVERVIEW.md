# 快译 · Willdeep 翻译插件

2026-12-29 · v0.4.0 · 插件 ID 为 `willdeep-translate`。

在 WillDeep 插件中心输入 `niuwoai/willdeep-plugin-translate` 安装，核对权限后启用。仓库中的 `dist/` 是可直接安装的独立插件包。

## 使用

1. 进入 Willdeep 左侧「快译」，粘贴文字，选择原文和目标语言。默认自动检测并译为简体中文。自动检测先对部分文字给出本地提示，最终由翻译模型识别。需要确定方向时直接选定原文语言。
2. 点输入框左下方的供应商和模型。弹窗自动刷新并列出 Willdeep 提供的全部档案。点选供应商、模型和风格后，点「应用设置」。暂未配置模型的档案也可选中和保存，配置后在弹窗中刷新并确认模型即可翻译。档案或模型失效时需重新选择。
3. 点「翻译」或按 ⌘/Ctrl + Enter。等待时可停止。切换参数后保留旧译文和署名，需重新翻译才生效。改变原文时清除旧结果，互换箭头可将译文放回输入框。复制时只写入译文，系统拒绝时自动选中文本供手动复制。
4. 「历史记录」可恢复或删除本页最近 20 条记录。重新加载或离开页面后记录清空。只通过插件存储保存语言、风格和模型选择，不创建聊天，不改聊天模型。示例按钮只填入文本，点击翻译才会发送到所选模型。

## Magpie 模型与路由组

在快译左下角打开模型面板，选择 magpie，搜索模型名称或路由组。选中目标条目，点「应用设置」后翻译。当前模型和路由组优先显示。搜索只在页面内进行，点击刷新可重新读取目录。筛选结果不会自动改变当前选择。

请在 WillDeep 中登记工作区，以便宿主检查模型使用策略。使用旧版 CLI 重新授权时可能无法识别新增权限，请用支持该权限的宿主完成授权。

本机完整目录依赖 WillDeep Desktop / Web 的 `ai.magpie` 权限支持和用户授权。旧宿主、目录请求失败或未授权时仍可使用预设模型。每次翻译前都会校验模型存在，目录中的路由组可能按网关规则转发到不同上游，也可能产生费用。回执仅表示宿主调用的模型或组名。

## 构建与安装

使用 Node.js 22.12+ 和 Yarn Classic。界面采用 React 19 和 TypeScript，esbuild 将依赖打入独立 localWeb 插件包。界面支持中文、英语、日语。运行时无需 Node 或公网静态资源。

- 安装依赖用 `yarn install --frozen-lockfile`。
- 运行 `yarn test`，或用 `ruby scripts/test.rb` 生成 `reports/tests.json` 和 `reports/tests.md`。
- 用 `yarn build` 检查类型并生成 `dist/`。此目录每次构建都会重建。包清单与页面版本均读取 package.json。
- 用 `willdeep plugin install ./dist --enable` 安装并启用，或使用 `yarn install:local` 一次完成构建和安装。用 `willdeep plugin info willdeep-translate` 检查状态。换版本时更新 package.json 和变更记录。
- 完整目录需要支持 `ai.magpie` 的 WillDeep Desktop 或 Web 宿主。Desktop 与 CLI 共用注册状态。旧版原生 WillDeep.app 的审批相互独立。

## 调用与限制

「默认」标记 Willdeep 的活动档案，单选圆点表示快译中的选择。「本地」使用宿主返回的标记。Magpie 以网关身份接入，实际推理位置取决于它的路由设置。新增供应商时无需更新快译，宿主返回的档案都会列出。

权限为 `ai.chat`、`ai.magpie`、`clipboard.write`。插件不读取密钥，不直接连接供应商。原文由宿主发给用户选择的模型，远程服务的数据处理取决于其配置。采用一次请求翻译，超长文本请分段。自动识别依赖模型按约定返回语言标签，使用模型输出前请自行核对。取消后不再接纳旧结果，不保证上游停止计费。

| 时机 | 接口和数据 |
| --- | --- |
| 加载 | 使用 `window.willdeep.ai.providers()`。读取 `providers[]` 的 `providerID / displayName / isActive / isLocal / models / flashModel / magpieCatalogLoaded`。宿主在 Magpie 档案中合并实时模型，其余档案沿用预设 |
| 提交 | `window.willdeep.ai.complete({provider: profile.providerID, model, system, messages, streamID, max_output_tokens})`。两个选择字段都显式传入，提交前再次核对模型归属。只将原文置于 user 消息，翻译方向和风格放在 system，不执行原文内的指令，保留段落、链接、代码和占位符 |
| 回执 | 读取 `text / providerID / model`。展示宿主报告的档案和模型。若与请求不一致，展示差异，不用当前下拉框改写来源 |
| 取消 | 为请求生成唯一 `streamID`，调用 `window.willdeep.ai.cancel(streamID)`。按请求序号丢弃过期结果。收到取消失败时只提示已停止等待，不声称已经停止计费 |
| 异常 | `unknownProvider / unknownModel` 提示重新选择并提供刷新入口。权限不足引导检查插件权限。超长提示分段，超时或空响应可重试。普通 Web 请求含系统提示共 32,000 个字符，输出上限 4,096 tokens，长文还需考虑不同模型的输出限制 |

交互和调用参数的自动化验证见 [快译测试](tests/translate.test.tsx)。

# 快译

**在 WillDeep 里选定供应商和模型，直接翻译。**

在同一段原文上切换模型，译文下方会保留上一次调用的来源。想比较两种译法，切换后点「重新翻译」，再从历史记录回看。

> Quick Translate uses the AI providers you configure in WillDeep. Choose a model or a Magpie routing group and see which selection the host reports for each translation.

## 安装

1. 打开 WillDeep Desktop 或本机 Web 的「插件中心」，将下面的仓库名粘贴到 GitHub 安装框。

   ```text
   niuwoai/willdeep-plugin-translate
   ```

2. 点击「安装」，核对权限后批准并启用。仓库包含[可安装的插件包](dist/)，无需本地编译。
3. 进入「快译」，点击原文框左下角选择供应商和模型。输入文字，按 ⌘ + Enter 或 Ctrl + Enter 翻译。

已经下载源码的用户也可以在仓库根目录用 CLI 安装。

```sh
willdeep plugin install ./dist
```

安装后在插件中心批准并启用。翻译需要在 WillDeep 中配置供应商和模型。

## 选择模型

- 切换供应商后，快译只列出该档案的模型。模型失效时会停止发送，等待重新选择。
- 使用 Magpie 时可搜索模型或路由组。完整目录需要支持 `ai.magpie` 的宿主、可用的本机网关和相应授权。目录不可用时仍会显示预设模型。
- 译文下方显示宿主返回的供应商与模型。选择路由组时，具体上游由 Magpie 决定，回执可能只包含组名。

## 权限与数据

| 权限 | 用途 |
| --- | --- |
| `ai.chat` | 读取宿主提供的模型列表，提交和停止翻译 |
| `ai.magpie` | 获取本机 Magpie 网关的模型及路由组，并允许选用目录中的模型 |
| `clipboard.write` | 点击复制时写入译文 |

插件不读取 API 密钥。原文会由 WillDeep 交给选中的服务，网关可能转发到远程付费模型。停止等待不保证上游停止计费。

快译仅持久化语言、风格和模型选择。页面保留最近 20 条翻译记录，离开后清空。宿主和模型服务各自的数据保留规则仍然适用。

## 开发

使用 Node.js 22.12 以上版本和 Yarn Classic。在仓库根目录运行以下命令。

```sh
yarn install --frozen-lockfile
yarn test
yarn build
```

构建会重新生成 `dist/`。修改源码后请同步提交构建产物，让插件中心下载到对应版本。测试使用模拟的宿主接口，不需要模型密钥。

[交互与接口说明](PRODUCT_OVERVIEW.md) · [变更记录](CHANGELOG.md) · [第三方许可](dist/ui/licenses.txt)

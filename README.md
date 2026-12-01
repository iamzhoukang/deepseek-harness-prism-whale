# 蓝鲸棱镜 0.3.3

适用于 DeepSeek Harness 桌面版 0.2.2-rc.5 的社区主题。以 RMvdesi 的 [Obsidian Prism v1.0.8](https://github.com/RMvdesi/obsidian-prism/tree/v1.0.8) 为基准，使用原版字符水波、地平线光晕、宠物引擎与 2D 元素周期表。

## 平台兼容性

| 平台 | 安装与验证情况 |
| --- | --- |
| macOS（Apple Silicon） | 已在 DeepSeek Harness 0.2.2-rc.5 桌面端验证主题、宠物和设置。 |
| Windows | 可在同版本桌面端使用相同的插件包，通过内置插件管理器安装。包含 Windows 工作区路径和系统字体回退。桌面端的显示、交互和重启尚待 Windows 实机验证。 |

GitHub Actions 的跨平台检查覆盖前端重建、打包、从安装包加载插件后端和注册统计模块。桌面端的验证范围见上表。

## 发给 Agent 安装

把下面这句话发给有权管理本机 DeepSeek Harness 的 Agent 即可。

> 请帮我把蓝鲸棱镜安装到 DeepSeek Harness 桌面端并验证。仓库是 https://github.com/iamzhoukang/deepseek-harness-prism-whale ，请按 README 使用 Harness 自带的插件管理器。

### Agent 安装步骤

适用于已初始化的 DeepSeek Harness 桌面版 **0.2.2-rc.5**，已在 macOS 上验证。首次使用请先打开一次桌面端。安装包已带构建好的前端和完整源码。

1. 确认目标是桌面配置。在 Harness 内使用内置工具 `plugin_manager` 的 `list_bundles` 查找包名 `@local/dsh-prism-whale`。如果相同版本已经启用，直接验证即可。如果已有本地开发版，先告知用户现有版本和安装来源，再决定是否替换。
2. 在该工具中调用 `install_bundle`，将下方固定版本的安装包 URL 原样作为 `target`。如果宿主提示需要批准这次插件安装，请通过宿主界面批准。此插件没有安装期构建脚本。
3. 再次列出插件，确认包版本为 **0.3.3** 且已启用。根据宿主返回的 `nextStep` 完成重载或重启，然后打开新对话，在 **设置 → 通用 → 蓝鲸棱镜** 核对版本和参数面板。

**固定版本安装包**　[下载 v0.3.3](https://github.com/iamzhoukang/deepseek-harness-prism-whale/releases/download/v0.3.3/dsh-prism-whale-0.3.3.tgz)

**在外部 Agent 中安装**　如果 Agent 可以操作本机终端，可先正常退出桌面端，再调用 Harness 自带的 CLI。以下是 macOS 默认安装位置的命令。版本不匹配时保留宿主的兼容性检查。

```sh
"/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh" plugin --profile desktop add "https://github.com/iamzhoukang/deepseek-harness-prism-whale/releases/download/v0.3.3/dsh-prism-whale-0.3.3.tgz"
open -a "DeepSeek Harness"
```

**Windows 安装**　优先把仓库链接发给桌面端的 Agent，按上方步骤使用内置插件管理器。也可在插件页面添加解压后的源码目录。

**手动安装或卸载**　也可从 [v0.3.3 发布页](https://github.com/iamzhoukang/deepseek-harness-prism-whale/releases/tag/v0.3.3) 下载源码，解压后在桌面端「插件 → 添加插件」选择含 `package.json` 的文件夹。选择文件夹安装时请保留该目录。卸载或停用请使用 Harness 插件管理。

## 功能

新会话上方显示本地概览、模型使用统计和额度入口；输入框固定在下方。概览支持工作区、全部、30 天与 7 天筛选。热图显示最近 27 周。计数使用 Harness 的本地事件投影，只折叠主会话实际发生的用户及助手消息，跳过分叉继承的记录；缓存命中率按输入 Token 加权。打开额度页才会请求 Harness 账号接口提供的充值及赠送余额。

输入框右上沿默认是原版蓝鲸和紫猫。抓住宠物，轻轻放到伙伴头顶可堆叠；在“设置 → 通用 → 蓝鲸棱镜 → 实用模块 → 输入框伙伴”可选仅蓝鲸、双伙伴、四伙伴或带迷你摆件。模型按钮打开原版标准二维周期表。亮起的元素绑定实际模型，推理档位和滑块由该模型的能力决定。会话用量试管跟随真实容量。

“设置 → 通用 → 蓝鲸棱镜”提供外观、交互与性能、实用模块三组共 19 项。场景预设会调整光效、首页动画帧率和画布精度，保留独立选择的伙伴和字体。设置保存在本机并兼容旧版配色和伙伴选择。

外观跟随 Harness 明暗设置，支持系统减弱动态效果。文件夹通过“插件 → 添加插件”本地安装，可在插件管理中禁用或卸载。用 node build.mjs 重建前端；没有安装脚本。宿主兼容目标固定为上述版本。

本次适配不包含 Antigravity 专用模型编排、周期表的可选 3D 模式、Omni 工作台、思考翻译或自动更新。所示余额为 DeepSeek 账户余额。

2026-12-01 移植。原版引擎和元素数据属于 RMvdesi 及相应上游贡献者，完整来源与条款见 [上游声明](NOTICE)、[第三方署名](THIRD_PARTY_NOTICES.md) 和 [GPL-3.0-only 许可证](LICENSE)。src/periodic-2d-view.cjs 修改了宿主特定的说明文字；src/pets.css 提取自原版样式。整包按 GPL-3.0-only 交付。

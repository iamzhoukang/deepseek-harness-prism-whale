# 蓝鲸棱镜 0.3.8

适用于 DeepSeek Harness 桌面版 0.2.2-rc.5 的社区主题。以 RMvdesi 的 [Obsidian Prism v1.0.8](https://github.com/RMvdesi/obsidian-prism/tree/v1.0.8) 为基准，使用原版字符水波、地平线光晕、像素宠物引擎。

## 平台兼容性

| 平台 | 安装与验证情况 |
| --- | --- |
| macOS（Apple Silicon） | 已在 DeepSeek Harness 0.2.2-rc.5 桌面端验证主题、宠物和设置。 |
| Windows 11 Pro（10.0.26200） | 2026-12-01 用户实机验证。Harness 0.2.2-rc.5 的桌面配置成功安装并启用 v0.3.5。按 `Ctrl+R` 后，设置面板、插件列表图标、首页蓝鲸与 Studio 概览、输入框像素伙伴均正常显示。 |

GitHub Actions 的跨平台检查覆盖前端重建、打包、从安装包加载插件后端和注册统计模块。桌面端的验证范围见上表。

## 发给 Agent 安装

把下面这句话发给有权管理本机 DeepSeek Harness 的 Agent 即可。

> 请帮我把蓝鲸棱镜安装到 DeepSeek Harness 桌面端并验证。仓库是 https://github.com/iamzhoukang/deepseek-harness-prism-whale ，请按 README 使用 Harness 自带的插件管理器。

### Agent 安装步骤

适用于已初始化的 DeepSeek Harness 桌面版 **0.2.2-rc.5**。macOS 和 Windows 11 可使用同一发布包。首次使用请先打开一次桌面端。安装包已带构建好的前端和完整源码。

1. 确认目标是桌面配置。在 Harness 内使用内置工具 `plugin_manager` 的 `list_bundles` 查找包名 `@local/dsh-prism-whale`。如果相同版本已经启用，直接验证即可。如果已有本地开发版，先告知用户现有版本和安装来源，再决定是否替换。
2. 在该工具中调用 `install_bundle`，将下方固定版本的安装包 URL 原样作为 `target`。如果宿主提示需要批准这次插件安装，请通过宿主界面批准。此插件没有安装期构建脚本。
3. 再次列出插件，确认包版本为 **0.3.8** 且已启用。根据宿主返回的 `nextStep` 完成重载或重启，然后打开新对话，在 **设置 → 通用 → 蓝鲸棱镜** 核对版本和参数面板。

**固定版本安装包**　[下载 v0.3.8](https://github.com/iamzhoukang/deepseek-harness-prism-whale/releases/download/v0.3.8/dsh-prism-whale-0.3.8.tgz)

**在外部 Agent 中安装**　如果 Agent 可以操作本机终端，可先正常退出桌面端，再调用 Harness 自带的 CLI。以下是 macOS 默认安装位置的命令。版本不匹配时保留宿主的兼容性检查。

```sh
"/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh" plugin --profile desktop add "https://github.com/iamzhoukang/deepseek-harness-prism-whale/releases/download/v0.3.8/dsh-prism-whale-0.3.8.tgz"
open -a "DeepSeek Harness"
```

**Windows 安装与刷新**　桌面端内置的 `plugin_manager` 可直接将发布包 URL 作为 `install_bundle` 的 `target`。本次实测返回 `application: applied`，按 `Ctrl+R` 即可看到新界面。

**宿主版本检查**　v0.3.8 的 `engines.dsh` 精确指定 `0.2.2-rc.5`。此次 Windows 实测中，rc.3 返回 `incompatible-version`。退出 Harness 并升级到 rc.5 后，原有桌面配置和会话保留，随后成功安装插件，全程未使用版本豁免。插件已安装后再升级宿主的行为仍待单独验证。

**后续更新**　按固定发布包 URL 安装的配置指向该版本。更新插件时，请使用新版发布页提供的 URL，并在插件列表核对版本。升级 Harness 前，可先检查插件声明的宿主版本范围。

**手动安装或卸载**　也可从 [v0.3.8 发布页](https://github.com/iamzhoukang/deepseek-harness-prism-whale/releases/tag/v0.3.8) 下载源码，解压后在桌面端「插件 → 添加插件」选择含 `package.json` 的文件夹。选择文件夹安装时请保留该目录。卸载或停用请使用 Harness 插件管理。

## 功能

新会话上方显示本地概览、按日期与模型堆叠的 Token 用量柱状图和额度入口；输入框固定在下方。概览支持工作区、全部、30 天与 7 天筛选。热图显示最近 27 周。计数使用 Harness 的本地事件投影，只折叠主会话实际发生的用户及助手消息，跳过分叉继承的记录；缓存命中率按输入 Token 加权。打开额度页才会请求 Harness 账号接口提供的充值及赠送余额。

输入框右上沿默认是原版蓝鲸和紫猫。抓住宠物，轻轻放到伙伴头顶可堆叠；在“设置 → 通用 → 蓝鲸棱镜 → 实用模块 → 输入框伙伴”可选仅蓝鲸、双伙伴、四伙伴或带迷你摆件。输入框使用 DeepSeek Harness 自带的模型菜单和推理强度选项，可用档位由当前模型决定。会话用量试管跟随真实容量。

“设置 → 通用 → 蓝鲸棱镜”提供外观、交互与性能、实用模块三组共 18 项。场景预设会调整光效、首页动画帧率和画布精度，保留独立选择的伙伴和字体。设置保存在本机并兼容旧版配色和伙伴选择。

首页统计沿用 Obsidian Prism 的 65 本书参考表，按当前工作区和日期范围将 Token 总量换算成大约多少本书，显示在热力图或模型统计下方。

已有对话的输入框下方也会显示缓慢流动的地平线光晕。在「交互与性能 → 首页与会话底部光晕」中开关；亮度随「环境氛围光浓度」调整。

外观跟随 Harness 明暗设置，支持系统减弱动态效果。文件夹通过“插件 → 添加插件”本地安装，可在插件管理中禁用或卸载。用 node build.mjs 重建前端；没有安装脚本。宿主兼容目标固定为上述版本。

本次适配不包含 Antigravity 专用模型编排、Omni 工作台、思考翻译或自动更新。所示余额为 DeepSeek 账户余额。

2026-12-01 移植。原版引擎属于 RMvdesi 及相应上游贡献者，完整来源与条款见 [上游声明](NOTICE)、[第三方署名](THIRD_PARTY_NOTICES.md) 和 [GPL-3.0-only 许可证](LICENSE)。src/pets.css 提取自原版样式。整包按 GPL-3.0-only 交付。

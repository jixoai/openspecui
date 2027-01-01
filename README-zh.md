<!--
Orthogonal intents (updated 2027-01-01 Asia/Shanghai):
1. 说明当前 OpenSpec 兼容线与项目工作流。
2. 说明 serve、App daemon、Direct Web 与静态导出命令。
3. 说明项目 Hooks，同时保持 OpenSpec CLI 的事实权威。

原始需求（2026-07-29）："补充 openspecui --web == openspecui serve --web；README 文档需要补充这些命令的介绍。"
原始需求（2026-08-01）："v7不兼容1.6.x，明确要求必须使用 v1.7.x。"
原始需求（2026-08-15）："v9的适配需要同时适配 1.8和1.9。"
原始需求（2026-08-28）："直接将 0.10.0 和 0.11.0 一起适配，然后发布 v11。"
原始需求（2026-10-02）："Openspec v1.14.0 释放了，你更新一下，调查变更内容，然后开始规划适配工作，我们将用标准工作流worktree来推进。让 codex 参与。完成后关于 github 上的相关 issue"
原始需求（2026-10-25）："开工" —— OpenSpecUI 15 线，适配 OpenSpec CLI 1.15.x（standalone 发行线）。
原始需求（2026-11-04）："后每隔 3 天检查一下有没有需要更新的，然后更近更新。按照标准工作流推进上线。" —— OpenSpecUI 16 线，适配 OpenSpec CLI 1.16.x。
原始需求（2026-11-11）："检查 OpenSpec CLI 上游是否有新版本，并按仓库标准工作流跟进上线。" —— OpenSpecUI 17 线，适配 OpenSpec CLI 1.17.x。
原始需求（2026-12-05）："我们不用做 18.0.0，直接一步到位，做 23.0.0+" / "18 是一个错误的版本号，你要理解我们版本映射关系" —— OpenSpecUI 23 线，适配 OpenSpec CLI 2.3.x（major 编码 CLI 的 major+minor）。
2026-12-23（update-openspec-cli-242）：OpenSpecUI 24 线，适配 OpenSpec CLI 2.4.x；升级命令推进到 `@2.4`，记录 2.4.0–2.4.2 沿用措辞。
2027-01-01（update-openspec-cli-25）：OpenSpecUI 25 线，适配 OpenSpec CLI 2.5.x；升级命令推进到 `@2.5`，记录 trackingFiles apply 证据与 goose/zencoder 共享交付。
-->

# OpenSpec UI

[English](./README.md) | [中文](./README-zh.md)

OpenSpecUI 是 OpenSpec 工作流的 Web 界面（动态模式 + 静态导出）。

## 版本兼容关系

| OpenSpecUI         | OpenSpec CLI 线                                      |
| ------------------ | ---------------------------------------------------- |
| `@latest` / `@^25` | 当前 + 已支持：`>=2.5.0 <2.6.0`                      |
| `@^24`（历史）     | 当前 + 已支持：`>=2.4.0 <2.5.0`                      |
| `@^23`（历史）     | 当前 + 已支持：`>=2.3.0 <2.4.0`                      |
| `@^17`（历史）     | 当前 + 已支持：`>=1.17.0 <1.18.0`                    |
| `@^16`（历史）     | 当前 + 已支持：`>=1.16.0 <1.17.0`                    |
| `@^15`（历史）     | 当前 + 已支持：`>=1.15.0 <1.16.0`                    |
| `@^14`（历史）     | 当前 + 已支持：`>=1.14.0 <1.15.0`                    |
| `@^13`（历史）     | 当前 + 已支持：`>=1.13.0 <1.14.0`                    |
| `@^12`（历史）     | 当前 + 已支持：`>=1.12.0 <1.13.0`                    |
| `@^11`（历史）     | 当前：`>=1.11.0 <1.12.0`；已支持：`>=1.10.0 <1.12.0` |
| `@^9`              | 当前：`>=1.9.0 <1.10.0`；已支持：`>=1.8.0 <1.10.0`   |
| `@^7`              | `>=1.7.0 <1.8.0`                                     |
| `@^6`              | 当前：`>=1.6.0 <1.7.0`；兼容：`>=1.7.0 <1.8.0`       |
| `@^5`              | 当前：`>=1.5.0 <1.6.0`；接受：`>=1.4.0 <1.6.0`       |
| `@^4`              | 当前：`>=1.4.0 <1.5.0`；接受：`>=1.3.0 <1.5.0`       |
| `@^3`              | `>=1.3.0 <1.4.0`                                     |
| `@^2`              | `>=1.2.0 <1.3.0`                                     |
| `@^1`              | `>=1.0.0 <1.2.0`                                     |

OpenSpecUI 的 major 编码 OpenSpec CLI 的 major 与 minor：`1.7 → 7`、`1.13 → 13`、`1.17 → 17`，
`2.3 → 23`、`2.4 → 24`，现在 `2.5 → 25`。OpenSpecUI 25 以单系列线适配 OpenSpec CLI 2.5.x：稳定版 2.5.x 是当前推荐线；
`2.6` 不做预先承诺——发布后另行验证决定。OpenSpecUI 24 保留为历史 2.4.x 产品线，OpenSpecUI 23 为历史 2.3.x 产品线，OpenSpecUI 17 保留为历史 1.17.x 产品线，OpenSpecUI 16
保留为历史 1.16.x 产品线，OpenSpecUI 15 保留为历史 1.15.x 产品线。

历史文档：

- 1.15：[`README-zh-1.15.0.md`](./README-zh-1.15.0.md)
- 1.14：[`README-zh-1.14.0.md`](./README-zh-1.14.0.md)
- 1.13：[`README-zh-1.13.0.md`](./README-zh-1.13.0.md)
- 1.12：[`README-zh-1.12.0.md`](./README-zh-1.12.0.md)
- 1.11：[`README-zh-1.11.0.md`](./README-zh-1.11.0.md)
- 1.9：[`README-zh-1.9.0.md`](./README-zh-1.9.0.md)
- 1.7：[`README-zh-1.7.0.md`](./README-zh-1.7.0.md)
- 1.6：[`README-zh-1.6.0.md`](./README-zh-1.6.0.md)
- 1.3：[`README-zh-1.3.0.md`](./README-zh-1.3.0.md)
- 1.2：[`README-zh-1.2.0.md`](./README-zh-1.2.0.md)
- 1.x UI / 1.2 之前 CLI 线：[`README-zh-1.x.md`](./README-zh-1.x.md)
- 0.16：[`README-0.16.0.md`](./README-0.16.0.md)

## 快速开始

```bash
# 推荐：不全局安装直接运行
npx openspecui@latest
bunx openspecui@latest

# 可选：全局安装
npm install -g openspecui
openspecui
```

选择 Direct Project Web 时，默认地址为 `http://localhost:3100`。

## OpenSpec CLI 兼容性

- OpenSpecUI 25 接受稳定版 OpenSpec CLI `>=2.5.0 <2.6.0`，并推荐 2.5 线。
- 稳定版 2.5.x 会被识别为当前线；这是单系列窗口。
- OpenSpec CLI `<2.5.0`（含全部 1.x 历史线与低于本下限的 2.0-2.4 线）、CLI `>=2.6.0` 以及所有预发布版均不受 OpenSpecUI 25 支持，并会被默认阻断。
- 上游 npm 包现在要求 Node.js `>=22.20.0`；standalone 二进制不依赖 Node。仓库根为贡献者与 fixture 声明同一下限。
- 若不兼容的 CLI 可执行文件仍然存在，版本不匹配对话框会提供 **Skip version check**。该绕过只在当前页面运行期有效，刷新或重新打开后清除，也不构成兼容性承诺。

OpenSpecUI 25 适配 OpenSpec CLI 2.5.x。本线新增一个契约成员：`instructions apply --json` 现在要求
`trackingFiles`——change 涉及的每个已存在跟踪任务文件的绝对路径（各一次；未配置跟踪或尚无文件时为 `[]`；
不可读的跟踪文件仍会列出，并同时出现在 `unavailableTrackingFiles`）。解析后的 `tasks` 列表被弃用并将在下一个
major 移除，但目前仍原样返回。2.5 还把八个工作流技能与 router 的指引拆分为 `references/`（默认 core 安装 7 个技能、
19 个 reference 文件；自定义全 workflow profile 安装 13 个技能、24 个 reference 文件），让 goose 与 zencoder
成为 universal 共享交付工具，编辑配置时保留 CRLF/注释，并把不可读的 preset 元数据区分为 `preset_unreadable`。
preset 与 store checkout 原样沿用：链接的预设提供 change 的 schema、context、rules、operation guidance 与
lifecycle actions，因此 change 可以声明 `preset:` 而不是 `schema:`；`store:` 接受 `{ id, checkout: dedicated }`，
`store bind|unbind` 管理 checkout；`update --dry-run --json` 携带固定的 `asks`（交互式更新是否会提问）与机器级
`globalSkills` 行及逐文件 edit 分类。`preset *`（无 `--json`）与 checkout 生命周期仍归 CLI 所有；
OpenSpecUI 只读取并保留声明，不创建或绑定 checkout。Agent 技能改为一次全局安装：universal 工具读共享的
`~/.agents/skills`，其余工具读 installer catalog 声明的各自全局目录（项目仍可保留自己的一份）；命令
文件彻底不再生成，因此 `delivery` 成为退休键——旧配置仍可携带，OpenSpecUI 只把它当证据展示，不再当开关。已接受清单为 87 个工具（49 个注册表声明 + 38 个来自上游
installer catalog；上游在 2.4.0–2.5.0 未新增工具），Amazon Q Developer 退役并由 Kiro 接替。生成来源从 `SKILL.md` 的 `generatedBy`
标记改为 installer 的 `~/.agents/.skill-lock.json`，OpenSpecUI 读取它，避免刚安装完就被误报为 stale。
2.3 新增一个命令组 `lifecycle`，其解析后的动作挂在工作流钩子上；OpenSpecUI 将其解码为类型化证据，
但不用它把关 apply 状态。`update --dry-run`/`--json` 与 `openspec install` 仍由 CLI 自己拥有；
standalone CLI 的安装与升级都用 `openspec install`（`openspec update` 仍是项目指令文件更新器）。
不要自行把安装切换到另一种方式。

升级 CLI：

```bash
npm install -g @fission-ai/openspec@2.5
```

standalone 安装则跟随 CLI 自己的发行命令：

```bash
openspec install
```

## 常见流程

### 启动项目服务

```bash
openspecui
openspecui ./my-project
openspecui serve ./my-project
openspecui --port 3200
```

裸命令是 `serve` 的缩写，每个 `serve` 进程只负责自己的项目 Server。若 App daemon 已经
运行，项目会被加入它的 **Workspaces**；否则交互式终端会询问
`Start OpenSpecUI App? [Y/n]`，非交互环境则打开 Direct Project Web。

### App daemon 与显式呈现模式

```bash
# 通过本地 App daemon 呈现当前项目（默认使用原生 OpenTray）
openspecui --app
openspecui serve --app

# 打开 Direct Project Web；若 daemon 已运行，同时附加 Workspace
openspecui --web
openspecui serve --web
openspecui serve --no-open

# 只管理用户级 App daemon，不管理项目 Server
openspecui start
openspecui start --web
openspecui stop
openspecui restart
openspecui restart --web
```

daemon 的宿主模式在启动时固定：native 使用保留式 OpenTray 窗口，`--web` 使用
普通 Browser Web 宿主。若重复 `start` 显式请求了另一种模式，请执行 CLI 提示的精确
`restart` 命令。`serve --no-open` 不会询问、启动 daemon、注册 Workspace 或打开浏览器。
带 URL 的 App 模式与项目级 App shell 地址设置已不再支持；daemon 只提供与当前 CLI
同版本打包的 App shell。每个 Workspace 标签都可以请求 daemon 在系统浏览器中打开当前
backend，页面本身不能提交任意 URL。

### 静态导出

```bash
openspecui export -o ./dist
openspecui export -o ./dist --base-path /docs --clean
```

### Nix

```bash
nix run github:jixoai/openspecui -- --help
nix develop
```

## 项目 Hooks

OpenSpecUI 支持从 `openspec/openspecui.hooks.ts` 加载项目级 hooks。
Hooks 刻意放在 `openspec/.openspecui.json` 之外，避免可执行的项目行为污染持久化的 UI 配置。

安装期类型可从 CLI 包导入：

```ts
import type { OnReadDocumentHookV1, OnRunWorkflowHookV2 } from 'openspecui/hooks'
```

### `onReadDocument`

当项目需要为 UI 消费者以不同方式呈现 OpenSpec markdown、又不想改写源文件时，使用 `onReadDocument`。
典型场景包括从其它文件解析需求 ID、为读者翻译 markdown，或为搜索/导出补充派生上下文。

```ts
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { OnReadDocumentHookV1 } from 'openspecui/hooks'

export const onReadDocument: OnReadDocumentHookV1 = async (ctx, read) => {
  const result = await read()
  if (ctx.document.kind !== 'spec') return result

  const glossaryPath = join(ctx.projectDir, 'openspec', 'glossary.md')
  const glossary = await readFile(glossaryPath, 'utf-8')

  return {
    ...result,
    markdown: `${result.markdown}\n\n---\n\n${glossary}`,
    watchFiles: [glossaryPath],
  }
}
```

`onReadDocument` 在 OpenSpecUI V1 中服务端运行，作用于动态视图、搜索与静态导出的处理后文档读取。
源文件读取保持原始且可审计，因此编辑、校验与源码检查仍使用原始 OpenSpec 文件。

### `onRunWorkflow`

使用 `onRunWorkflow` 在 OpenSpecUI 把最终 OPSX 调用载荷交给 agent 或命令运行器之前进行调整。
OpenSpec CLI 仍是 workflow 状态、指令、schema、校验与归档行为的唯一事实来源。

```ts
import type { OnRunWorkflowHookV2 } from 'openspecui/hooks'

export const onRunWorkflow: OnRunWorkflowHookV2 = async (ctx, run) => {
  const result = await run()
  if (result.kind !== 'agent-prompt') return result

  return {
    ...result,
    text: `${result.text}\n\nPlanning root: ${ctx.target.planningRoot.path}\nProject policy: include security impact in the final summary.`,
  }
}
```

如果 hook 抛错，OpenSpecUI 会回退到默认结果并附上诊断信息，而不是阻断界面。

## 核心能力

- specs/changes/tasks 状态仪表盘
- Config/Schema 查看与编辑
- 用于 change action 的 OPSX compose 面板
- 多标签 PTY 终端（xterm + ghostty-web）
- 动态模式与静态模式搜索
- 用于文档托管的静态快照导出
- 用于文档投影与 OPSX 调用定制的项目级 hooks

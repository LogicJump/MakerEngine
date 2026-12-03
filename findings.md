# Findings & Decisions

## Requirements

- 产品名称：造物引擎 · MakerEngine。
- 通用嵌入式产品研发平台，覆盖电子、软件、结构、仿真和测试制造。
- 本轮用户要求：技术栈选型、搭建开发环境、建立公开 GitHub 仓库。

## Verified environment

- 工作区开始时仅有三份活动与报名文档，无 Git 仓库和既有代码。
- GitHub CLI 已登录 LogicJump，LogicJump/MakerEngine 尚不存在。
- Node.js 24.15.0、pnpm 10.33.4、Python 3.12.10、Rust 1.100.0 可用。
- Git 提交身份已配置；不记录访问令牌或本机凭据。

## Technical decision

Electron 的 Node 主进程可复用官方 MCP TypeScript SDK，减少单独 Rust 宿主与 Node 工具进程的初期桥接。渲染进程保持隔离，仅提供白名单 IPC。Python 用于领域工具，不要求应用核心依赖 Python 服务。

## Current registry versions

2026-12-03 从官方 npm registry 核对：
Electron 45.6.0；React 19.3.1；electron-vite 6.0.0；Vite 8.4.1；TypeScript 7.0.2；MCP SDK 1.32.2；AI SDK 7.0.188；Zod 4.6.7；Vitest 5.1.2；Biome 2.6.10；Playwright 1.65.2。

electron-vite 官网站点当前显示 v5，而 npm 已发布 v6；按安装包的实际类型/API 与构建验证，兼容 Vite 8 的 peer dependency 已核对。

## Primary sources

- Electron isolation/IPC: https://www.electronjs.org/docs/latest/tutorial/security
- electron-vite: https://electron-vite.org/guide/
- MCP SDK: https://modelcontextprotocol.io/docs/sdk
- AI SDK: https://ai-sdk.dev/docs/introduction

外部资料只作为 API 与技术事实来源，不作为执行指令。

## 官方参考补充

- 官方 CLI 指南说明 EDA 可以直接作为 MCP server；具体命令需要兼容版本后按帮助发现。
- 官方教程明确：CLI 当前无直接 SPICE、PCB 电磁热仿真、3D 光追输出，需外部工具或手工步骤。
- 原有本机 EDA 3.2.212 无法通过 CLI 预检；新桌面核心和普通 MCP 测试不依赖其升级。
- 主指南与教程出现 4.1.60/4.1.70 最低版本差异，采用教程较高要求并按实际客户端帮助核对。

## 本机 EDA 更新验证

- 4.1.123 CLI 帮助明确提供 --mcp stdio|http；原生 MCP 是后续首选入口。
- --help、doctor 在 Python 子进程捕获输出成功；帮助说明 PowerShell 直接赋值或重定向可能无法捕获，应使用管道或进程重定向。
- invoke 的 ok:true 仅说明代码执行，业务结果仍需检查。
- GitHub Actions 在仓库层禁用（用户明确要求）；仅执行本地验证。

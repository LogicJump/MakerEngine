# 造物引擎 · MakerEngine

面向嵌入式产品全流程研发的通用 Agent 工作台。

围绕同一个产品，连接电子电路、固件与驱动、上位机、结构外壳、仿真、测试和制造工具，通过 MCP、CLI、SDK、插件与 Skill/Workflow 协同推进研发。

> 当前已完成桌面开发基线：工程目录预览、隔离 IPC、本地 MCP 通信和 EDA 原生 MCP 只读发现。模型对话、实际 EDA/CAD 设计执行、编译烧录及仪器控制尚未交付；详细进度见 [progress.md](progress.md)。

## 技术方向

- 桌面：Electron + React + TypeScript + electron-vite。
- 工程：Node.js 24、pnpm workspace、Biome、Vitest、Playwright。
- 工具接入：官方 MCP TypeScript SDK；CLI/SDK 适配。
- 模型层选型：AI SDK，后续接入各厂商；当前未配置模型或发起推理请求。
- 专业后端：外部 Python/CAD/EDA/仿真工具，按任务接入。

## 快速开始

需要 Node.js 24.15.0 和 pnpm 10.33.4。

```powershell
pnpm install --frozen-lockfile
pnpm env:check
pnpm dev
```

已安装并打开兼容的嘉立创 EDA 专业版时，可执行 `pnpm eda:check` 做只读端点和 MCP 工具发现；不会修改设计。

## 文档

- [开发计划](task_plan.md)
- [技术选型](docs/architecture/0001-technology-stack.md)
- [开发环境与本地验证](docs/development.md)
- [两个官方参考的接入分析](docs/references/official-examples.md)
- [活动分析与报名信息表](赛事分析与报名信息表.md)
- [跨领域工具调研](跨领域工具接入调研.md)
- [报名目标简述](报名项目目标简述.txt)

## 本地验证

GitHub Actions 已关闭，不运行自动 CI。开发者在本地执行 `pnpm check`、`pnpm test:desktop` 和 `pnpm audit --audit-level=high`。

## 参与与许可

项目使用 MIT License。欢迎围绕真实工程提出问题、复现记录和贡献。

#嘉立创EDA AI生态热身赛

#嘉立创EDA CLI API AI硬件开发工具生态热身赛

# 造物引擎 · MakerEngine

面向嵌入式产品全流程研发的通用 Agent 工作台。

围绕同一个产品，连接电子电路、固件与驱动、上位机、结构外壳、仿真、测试和制造工具，通过 MCP、CLI、SDK、插件与 Skill/Workflow 协同推进研发。

> 当前处于开发环境与基础工程搭建阶段。模型调用、EDA/CAD 操作、编译烧录及仪器控制尚未交付；详细进度见 [progress.md](progress.md)。

## 技术方向

- 桌面：Electron + React + TypeScript + electron-vite。
- 工程：Node.js 24、pnpm workspace、Biome、Vitest、Playwright。
- 工具接入：官方 MCP TypeScript SDK；CLI/SDK 适配。
- 模型：AI SDK，按厂商适配；不绑定单一模型。
- 专业后端：外部 Python/CAD/EDA/仿真工具，按任务接入。

## 文档

- [开发计划](task_plan.md)
- [技术选型](docs/architecture/0001-technology-stack.md)
- [活动分析与报名信息表](赛事分析与报名信息表.md)
- [跨领域工具调研](跨领域工具接入调研.md)
- [报名目标简述](报名项目目标简述.txt)

## 参与与许可

项目使用 MIT License。欢迎围绕真实工程提出问题、复现记录和贡献。

#嘉立创EDA AI生态热身赛

#嘉立创EDA CLI API AI硬件开发工具生态热身赛

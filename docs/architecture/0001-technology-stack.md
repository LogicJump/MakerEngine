# ADR 0001：开发基线技术选型

日期：2026-12-03。状态：采用，随工程验证修正具体版本。

## 目标与约束

造物引擎是面向嵌入式产品研发的通用桌面 Agent，覆盖电路、固件与上位机、结构建模、仿真、测试制造。需要调用本地专业软件、MCP 进程与开发工具，优先 Windows，同时保留跨平台边界。

## 桌面方案比较

| 方案                          | 优点                                                     | 当前成本                                               | 决策 |
| ----------------------------- | -------------------------------------------------------- | ------------------------------------------------------ | ---- |
| Electron + React + TypeScript | Node 生态可直接集成 MCP/模型 SDK；桌面文件与进程能力成熟 | 运行包和内存占用较大                                   | 采用 |
| Tauri + React + Rust          | 轻量，原生权限边界明确                                   | 当前工具主要依赖 Node/Python，引入 Rust 宿主与额外桥接 | 暂缓 |
| 浏览器应用 + 本地服务         | 前后端部署灵活                                           | 用户额外维护本地服务，安装和工具接入流程更长           | 暂缓 |

## 工程与模块

- Node 24、pnpm 10，单一 pnpm-lock.yaml，固定直接依赖版本。
- apps/desktop：Electron main、sandboxed preload 与 React renderer。
- apps/desktop/src/shared：桌面跨进程类型契约；工具结果用官方 SDK schema 验证。
- packages/tool-runtime：官方 MCP SDK 和工具通信边界。
- AI SDK 作为多厂商模型接入方向；第一阶段不配置密钥、不发起付费推理。
- Python/uv：后续 CAD、仿真、仪器工具环境，独立于桌面核心。
- 长期任务通过独立工作进程执行；当前不增加空的后台服务。
- 持久化拟使用本地 SQLite；数据模型确定后再引入，不在环境搭建阶段先造数据库。
- Biome、TypeScript、Vitest、Playwright 作为本地质量工具；按用户要求禁用 GitHub Actions。

## 当前交付边界

交付可启动桌面壳、工程目录选择、真实运行时信息、类型化 IPC、MCP 本地通信测试、开发脚本和 CI。模型对话、真实 EDA/CAD 执行、烧录、仪器控制和结构校验属于后续里程碑，不能以静态 UI 代替实际能力。

## 信任边界

- renderer 无 Node 权限；contextIsolation 与 sandbox 开启。
- preload 只暴露具体白名单方法，不暴露通用 ipcRenderer 或任意命令执行。
- IPC 检查发送者；导航、弹窗与浏览器权限默认受限。
- 未来模型输出、工程文档和 MCP 返回均视为不可信输入；执行权限由代码强制。
- 本地路径、凭据和运行日志不自动上传；依赖脚本采用明确允许列表。

## 一手依据

- https://www.electronjs.org/docs/latest/tutorial/security
- https://electron-vite.org/guide/
- https://modelcontextprotocol.io/docs/sdk
- https://ai-sdk.dev/docs/introduction

官网文档和 npm 当前版本存在时间差时，以锁定包实际 API、peer requirements 和本项目测试共同验证。

## 开发基线验证结论

- Windows 本地的类型、格式、MCP 测试、生产构建和开发/生产桌面冒烟已通过。
- 主进程可选择真实目录并预览一级文件；renderer 使用受限 preload 方法。
- EDA 4.1.123 原生 MCP stdio 工具发现已通过，未执行设计命令。
- 使用本地 pnpm check/test:desktop/audit；GitHub Actions 已在仓库设置中禁用。
- 安装包生成工具留待发布阶段选型，当前未引入 electron-builder。

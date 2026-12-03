# 开发环境

## 必需环境

- Node.js 24.15.0（.nvmrc）与 pnpm 10.33.4（packageManager）。
- Git。GitHub CLI 仅在维护仓库时需要。
- Windows 是当前已验证平台；GitHub Actions 按用户要求关闭，所有检查在本地执行。Linux/macOS 尚未验证。

现有 pnpm 可直接运行；新环境可以使用 Corepack 启用 package.json 固定的 pnpm，或按 pnpm 官方方式安装对应版本。无需修改系统已有 Python/Rust 安装。

## 初始化与启动

```powershell
pnpm install --frozen-lockfile
pnpm env:check
pnpm dev
```

首次安装 Electron 需要下载运行时。依赖脚本只允许 electron 与 esbuild。遇到下载问题先检查网络，不要关闭证书校验。

## 验证

```powershell
pnpm check
pnpm test:desktop
pnpm audit --audit-level=high
```

- pnpm test：实际启动本地 MCP 测试服务，验证工具发现、参数/结果和失败处理；不访问模型或设备。
- pnpm test:desktop：构建并启动真实 Electron，检查隔离边界和目录预览。原生目录选择框在测试中替换为指定目录，后续 IPC 和文件系统读取为真实执行。
- output/desktop-smoke.png 是本地冒烟截图，不提交版本库。

## 目录与边界

- apps/desktop/src/main：本地权限和 IPC。
- apps/desktop/src/preload：白名单类型桥接。
- apps/desktop/src/renderer：React 工作台，不直接访问 Node。
- apps/desktop/src/shared：桌面 IPC 契约。
- packages/tool-runtime：MCP 工具通信；尚未接入 UI 或任意用户配置。
- tests：真实桌面集成检查。
- scripts：开发环境诊断。

## 外部工具

Python、uv、嘉立创 EDA、FreeCAD、CadQuery、Fusion、Blender、编译器及仪器环境按后续适配器单独安装。安装桌面工程依赖不会自动下载 CAD、连接模型服务、烧录设备或修改工程。

## EDA 只读预检

```powershell
pnpm eda:check
```

CLI 不在 PATH 中时，先设置 `LCEDA_PRO_PATH` 为本机可执行文件路径。该命令只运行 doctor 并通过 stdio 发现 MCP 工具，不调用设计命令、不创建或关闭会话。需要先手动打开兼容版本的专业版客户端。

本次实测：专业版 4.1.123，端点 connected/versionMatch 均为 true，返回 help/discover/call 三个入口工具。工具发现不等于完成了设计修改或业务验收，工作台 UI 的工具配置与模型执行仍待实现。

生产页面使用严格 CSP；仅本地 Vite 开发模式为 React Refresh 放行内联启动脚本。

## 下一阶段

在当前基线之上接入项目持久化、模型供应商配置与流式任务、用户配置的 MCP 服务管理，然后实现 EDA—代码—结构的第一条真实案例。所有执行权限与结果应可追踪。

import {
  ArrowUpRight,
  Box,
  Braces,
  CircuitBoard,
  File,
  FlaskConical,
  Folder,
  FolderOpen,
  Hammer,
  Layers3,
  Plug,
  Terminal,
  Workflow,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { RuntimeInfo, WorkspaceSnapshot } from '../../shared/contracts';

const domains = [
  { icon: CircuitBoard, name: '电路与 PCB', description: '嘉立创 EDA · 设计与工程检查' },
  { icon: Braces, name: '固件与软件', description: '驱动、RTOS、上位机与通信' },
  { icon: Box, name: '结构与外壳', description: '参数化建模与机电协同' },
  { icon: FlaskConical, name: '仿真与分析', description: '电路、电磁与热分析工具' },
  { icon: Terminal, name: '调试与测试', description: '日志、调试器与测量仪器' },
  { icon: Hammer, name: '制造与交付', description: '生产资料、治具与制造准备' },
];

export function App() {
  const [runtime, setRuntime] = useState<RuntimeInfo | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceSnapshot | null>(null);
  const [error, setError] = useState('');
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    window.makerEngine
      .getRuntimeInfo()
      .then(setRuntime)
      .catch(() => {
        setError('桌面连接不可用，请通过 pnpm dev 启动应用。');
      });
  }, []);

  async function openWorkspace() {
    setOpening(true);
    setError('');
    try {
      const selected = await window.makerEngine.openWorkspace();
      if (selected) setWorkspace(selected);
    } catch {
      setError('无法读取该目录，请检查访问权限后重试。');
    } finally {
      setOpening(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="工程导航">
        <div className="brand">
          <span className="brand-mark">
            <Layers3 size={22} />
          </span>
          <div>
            <strong>造物引擎</strong>
            <span className="brand-subtitle">MakerEngine</span>
          </div>
        </div>
        <div className="navigation-label">WORKSPACE</div>
        <div className="nav-current">
          <Workflow size={17} />
          <span>研发工作台</span>
          <span className="key-hint">01</span>
        </div>
        <div className="sidebar-section-heading">
          <span>当前工程</span>
          <FolderOpen size={15} />
        </div>
        {workspace ? (
          <div className="project-tree">
            <strong className="project-root">
              <Folder size={16} />
              {workspace.name}
            </strong>
            {workspace.entries.length === 0 && <p className="muted">这个工程目录还是空的。</p>}
            {workspace.entries.map((entry) => (
              <div className="tree-entry" key={entry.name}>
                {entry.kind === 'directory' ? <Folder size={14} /> : <File size={14} />}
                <span>{entry.name}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="sidebar-empty">
            <Folder size={22} />
            <p>还没有打开工程</p>
            <span>从本地目录开始</span>
          </div>
        )}
        <div className="sidebar-footer">
          <span className="status-dot" />
          <div>
            <strong>本地开发环境</strong>
            <span className="runtime-version">
              {runtime ? `v${runtime.version} · ${runtime.platform}` : '正在连接桌面进程…'}
            </span>
          </div>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <span className="breadcrumb">MakerEngine</span>
            <span className="separator">/</span>
            <span>{workspace?.name ?? '研发工作台'}</span>
          </div>
          <span className="development-badge">开发基线</span>
        </header>
        <div className="main-content">
          <div className="eyebrow">
            <span /> EMBEDDED PRODUCT WORKSPACE
          </div>
          <h1>从一个想法，开始造物。</h1>
          <p className="intro">
            把电路、代码与结构放进同一个工程。让专业工具协同，让每一步都有据可查。
          </p>

          <section className="project-panel" aria-labelledby="project-title">
            <div className="project-panel-icon">
              <FolderOpen size={26} />
            </div>
            <div className="project-panel-copy">
              <span className="small-label">PROJECT CONTEXT</span>
              <h2 id="project-title">{workspace?.name ?? '打开你的产品工程'}</h2>
              <p>{workspace?.path ?? '选择本地目录，查看工程文件。所有文件保持在原位置。'}</p>
            </div>
            <button type="button" onClick={openWorkspace} disabled={opening}>
              <FolderOpen size={16} />
              {opening ? '正在读取…' : '打开工程目录'}
              <ArrowUpRight size={16} />
            </button>
          </section>
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <section aria-labelledby="domains-title" className="domains-section">
            <div className="section-heading">
              <h2 id="domains-title">一个工程，连接不同专业</h2>
              <span>专业能力接入规划</span>
            </div>
            <div className="domain-grid">
              {domains.map(({ icon: Icon, name, description }) => (
                <article className="domain-item" key={name}>
                  <Icon size={21} strokeWidth={1.6} />
                  <h3>{name}</h3>
                  <p>{description}</p>
                  <span className="planned-label">待接入</span>
                </article>
              ))}
            </div>
          </section>

          <section className="runtime-panel" aria-label="运行环境">
            <div>
              <Terminal size={17} />
              <strong>桌面运行时</strong>
            </div>
            <dl>
              <div>
                <dt>Electron</dt>
                <dd>{runtime?.electron ?? '读取中'}</dd>
              </div>
              <div>
                <dt>Node.js</dt>
                <dd>{runtime?.node ?? '读取中'}</dd>
              </div>
              <div>
                <dt>工具连接</dt>
                <dd>MCP / CAD 尚未连接</dd>
              </div>
            </dl>
          </section>
          <div className="next-step">
            <Plug size={17} />
            <p>下一步：配置模型与工具服务，建立第一条真实的跨专业研发流程。</p>
          </div>
        </div>
        <footer className="workspace-footer">
          <span>造物引擎 · MakerEngine</span>
          <span>本地工程 · 显式工具接入 · 可验证结果</span>
        </footer>
      </main>
    </div>
  );
}

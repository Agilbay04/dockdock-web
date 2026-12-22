import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import { captures, docs, install, release, repo } from './product.js';
import { InstallReplay } from './InstallReplay';
import { BackToTop, ThemeControl } from './PageControls';

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

function BrandMark({ className = '' }: { className?: string }) {
  return <span className={`brand-mark ${className}`} aria-hidden="true"><img src={asset('images/whale.png')} width="1904" height="1338" alt="" /></span>;
}

function SectionLabel({ command }: { command: string }) {
  return <p className="section-label"><span aria-hidden="true">$</span> {command}</p>;
}

function Tabs({ id, items, active, onChange, label }: {
  id: string; items: { label: string }[]; active: number; onChange: (index: number) => void; label: string;
}) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = items.length - 1;
    let next: number;
    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    else return;
    event.preventDefault();
    onChange(next);
    tabs.current[next]?.focus();
  }
  return <div className="tabs" role="tablist" aria-label={label}>
    {items.map((item, index) => <button type="button" key={item.label} role="tab"
      ref={button => { tabs.current[index] = button; }} id={`${id}-tab-${index}`}
      aria-selected={active === index} aria-controls={`${id}-panel-${index}`} tabIndex={active === index ? 0 : -1}
      onClick={() => onChange(index)} onKeyDown={event => move(event, index)}>{item.label}</button>)}
  </div>;
}

function CopyCommands({ commands }: { commands: string[] }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'selected'>('idle');
  const text = commands.join('\n');
  const code = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      if (code.current) {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code.current);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setStatus('selected');
    }
    timer.current = window.setTimeout(() => setStatus('idle'), 2800);
  }
  return <>
    <div className="command-content">
      <pre tabIndex={0} aria-label="Installation commands"><code ref={code}>{text}</code></pre>
      <button type="button" className="button button-outline copy" onClick={copy}>{status === 'copied' ? 'Copied ✓' : 'Copy commands'}</button>
    </div>
    <span className="sr-only" role="status">{status === 'copied' ? 'Commands copied to clipboard.' : status === 'selected' ? 'Clipboard unavailable. Commands selected for manual copying.' : ''}</span>
    {status === 'selected' && <p className="copy-note">Commands selected. Copy them manually with your keyboard.</p>}
  </>;
}

function WindowBar({ name, right }: { name: string; right?: string }) {
  return <div className="window-bar" data-trailing-label={Boolean(right)}><span className="window-dots" aria-hidden="true"><i /><i /><i /></span><span>{name}</span>{right && <span className="window-meta">{right}</span>}</div>;
}

function SiteHeader() {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const mobile = window.matchMedia('(max-width: 40rem)');
    function onResize() { if (!mobile.matches) setOpen(false); }
    function onPointer(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    }
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape' || !mobile.matches) return;
      setOpen(false);
      if (header.current?.contains(document.activeElement)) toggle.current?.focus();
    }
    mobile.addEventListener('change', onResize);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      mobile.removeEventListener('change', onResize);
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function goHome(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setOpen(false);
    if (window.location.hash !== '#top') window.history.pushState(null, '', '#top');
    header.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  return <header className="site-header" id="top" tabIndex={-1} ref={header}>
    <div className="wrap header-row">
      <a className="brand" href="#top" aria-label="dockdock home" onClick={goHome}><BrandMark /><span>dockdock</span></a>
      <button type="button" ref={toggle} className="icon-button nav-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'}
        aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(current => !current)}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d={open ? 'm6 6 12 12M18 6 6 18' : 'M4 6h16M4 12h16M4 18h16'} />
        </svg>
      </button>
      <nav id="main-navigation" aria-label="Main navigation" data-open={open}>
        <a href="#features" onClick={() => setOpen(false)}>Features</a>
        <a href="#showcase" onClick={() => setOpen(false)}>Screenshots</a>
        <a href="#install" onClick={() => setOpen(false)}>Install</a>
        <a className="mobile-github" href={repo}>GitHub <span aria-hidden="true">↗</span></a>
      </nav>
      <div className="header-actions"><a className="github" href={repo}>GitHub <span aria-hidden="true">↗</span></a><ThemeControl /></div>
    </div>
  </header>;
}

export function App() {
  const [platform, setPlatform] = useState(0);
  const [view, setView] = useState(0);
  const [expanded, setExpanded] = useState(0);
  const [replayRun, setReplayRun] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = captures[expanded] ?? captures[0]!;

  function openCapture(index: number) {
    setExpanded(index);
    dialog.current?.showModal();
  }

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <SiteHeader />
    <main id="main" tabIndex={-1}>
      <section className="hero wrap" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="hero-identity"><BrandMark className="hero-mark" /><a className="release" href={release.url}><span className="status-dot" aria-hidden="true" /> {release.tag} <span className="release-rule" aria-hidden="true" /> Compose over SSH <span aria-hidden="true">↗</span></a></div>
          <h1 id="hero-title">Docker in<br />your <em>terminal.</em></h1>
          <p className="lead">A mouse-enabled terminal dashboard for Docker containers, Compose projects, images, volumes and networks. One Go binary, no browser, web server or background service.</p>
          <div className="hero-actions"><a className="button button-primary" href="#install"><span aria-hidden="true">$</span> Install dockdock <span aria-hidden="true">↓</span></a><a className="button button-outline" href="#showcase">Explore the UI <span aria-hidden="true">↗</span></a></div>
          <p className="platforms">Linux <span>/</span> macOS <span>/</span> Windows</p>
        </div>
        <figure className="hero-visual">
          <div className="terminal-window hero-terminal"
            title="Click the terminal to replay the installation"
            onClick={event => { if (!window.getSelection()?.toString() && !(event.target as Element).closest('button')) setReplayRun(run => run + 1); }}>
            <WindowBar name="bash · ~/Downloads" />
            <div id="hero-terminal">
              <InstallReplay id="installer-transcript" key={replayRun} />
            </div>
          </div>
          <figcaption className="hero-caption"><span><span className="status-dot" aria-hidden="true" /> Recorded Linux output · nothing runs here</span></figcaption>
        </figure>
      </section>

      <div className="section-divider"><div className="wrap"><span>DOCKER ENGINE</span><span>COMPOSE</span><span>LOCAL + SSH CONTEXTS</span></div></div>

      <section className="wrap section" id="features" aria-labelledby="features-title">
        <div className="section-intro feature-intro"><SectionLabel command="dockdock --help" /><h2 id="features-title">One workspace.<br />Local or remote.</h2><p>Go from inspecting your Docker engine to reviewing a Compose change in the same terminal.</p></div>
        <ol className="feature-list">
          <li><span className="feature-index">01</span><h3>See what’s running.</h3><p>Browse containers, images, volumes, and networks. Inspect resource details and see disk usage without leaving the dashboard.</p></li>
          <li><span className="feature-index">02</span><h3>Work over SSH.</h3><p>Switch to a named SSH Docker context. Attach existing Compose files on that host and review on-server commands before approval.</p></li>
          <li><span className="feature-index">03</span><h3>Keep editing and running separate.</h3><p>Preview and edit Compose YAML. Saving does not start containers, and Attach only records private project metadata.</p></li>
        </ol>
      </section>

      <section className="showcase-section" id="showcase" aria-labelledby="showcase-title"><div className="wrap section">
        <div className="section-intro"><SectionLabel command="ls ./screenshots" /><h2 id="showcase-title">A closer look.</h2><p>Real GNOME Terminal captures, from local containers to a Compose review over SSH.</p></div>
        <Tabs id="capture" label="Product screenshots" items={captures} active={view} onChange={setView} />
        {captures.map((capture, index) => <figure className="showcase-figure" key={capture.id} role="tabpanel" id={`capture-panel-${index}`} aria-labelledby={`capture-tab-${index}`} hidden={view !== index}>
          <div className="terminal-window"><WindowBar name={`dockdock / ${capture.id}`} right={release.tag} />
            <img src={asset(capture.image)} alt={capture.alt} width={capture.width} height={capture.height} loading="lazy" />
          </div>
          <figcaption><span>{capture.caption}</span><button className="button button-outline" type="button" onClick={() => openCapture(index)}>Enlarge <span aria-hidden="true">↗</span></button></figcaption>
        </figure>)}
      </div></section>

      <section className="wrap section install-section" id="install" aria-labelledby="install-title">
        <div className="section-intro"><SectionLabel command="./install" /><h2 id="install-title">Get dockdock.</h2><p>Choose your platform. You’ll need Docker Engine access for live resources and the Docker Compose plugin for Compose commands.</p><a className="inline-link" href={docs}>Read the installation guide <span aria-hidden="true">↗</span></a></div>
        <div className="install-card">
          <Tabs id="platform" label="Operating systems" items={install} active={platform} onChange={setPlatform} />
          {install.map((item, index) => <div className="install-panel" key={item.id} role="tabpanel" id={`platform-panel-${index}`} aria-labelledby={`platform-tab-${index}`} hidden={platform !== index}>
            <p className="shell-label"><span aria-hidden="true">›</span> {item.shell}</p>
            {platform === index && <CopyCommands commands={item.commands} />}
            <p className="requirements">{item.requirements} Download and review the first file before running it.</p>
            <div className="downloads"><span>{release.tag} archives</span><a href={item.downloads.amd64}>amd64 <span aria-hidden="true">↓</span></a><a href={item.downloads.arm64}>arm64 <span aria-hidden="true">↓</span></a><a href={`${repo}/releases/download/${release.tag}/SHA256SUMS`}>Checksums <span aria-hidden="true">↗</span></a></div>
          </div>)}
        </div>
      </section>
    </main>
    <footer className="site-footer"><div className="wrap footer-row"><div className="footer-brand"><BrandMark /><div><a className="footer-name" href="#top">dockdock</a><p>© 2026 Agil · MIT license</p></div></div><div className="footer-links"><a href={repo}>Source <span aria-hidden="true">↗</span></a><a href={`${repo}/releases`}>Releases <span aria-hidden="true">↗</span></a><a href={`${repo}/issues`}>Issues <span aria-hidden="true">↗</span></a></div></div></footer>
    <BackToTop />
    <dialog ref={dialog} className="shot-dialog" aria-label={current.label} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="dialog-body"><div className="dialog-header"><span>{current.label}</span><form method="dialog"><button type="submit" className="button button-outline" autoFocus>Close <span aria-hidden="true">×</span></button></form></div><img src={asset(current.image)} width={current.width} height={current.height} alt={current.alt} /></div>
    </dialog>
  </>;
}

import { useEffect, useRef, useState } from 'react';
import { createInstallFrames } from './install-demo.js';

const frames = createInstallFrames();
const finalIndex = frames.length - 1;

export function InstallReplay({ id }: { id: string }) {
  const [index, setIndex] = useState(0);
  const frame = frames[index]!;
  const complete = index === finalIndex;
  const moveFocus = useRef(false);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function showResult() {
      if (preference.matches) setIndex(finalIndex);
    }
    showResult();
    preference.addEventListener('change', showResult);
    return () => preference.removeEventListener('change', showResult);
  }, []);

  useEffect(() => {
    if (complete || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => setIndex(index + 1), frame.delay);
    return () => window.clearTimeout(timer);
  }, [complete, frame.delay, index]);

  useEffect(() => {
    if (complete && moveFocus.current) {
      stage.current?.focus({ preventScroll: true });
      moveFocus.current = false;
    }
  }, [complete]);

  return <div className="install-replay" id={id} aria-label="Linux installer replay">
    <div className="shell-line replay-command"><span className="shell-prompt" aria-hidden="true">~ $</span><code>{frame.command}{frame.phase === 'typing' && <span className="cursor" aria-hidden="true" />}</code></div>
    <div className="replay-stage" data-phase={frame.phase} ref={stage} tabIndex={-1} aria-label="Installation transcript">
      {frame.phase === 'running' && <p className="replay-progress" aria-hidden="true"><span /> Running the installer…</p>}
      {frame.output && <pre className="replay-output" aria-label="Installer output"><code>{frame.output}</code></pre>}
    </div>
    <div className="replay-tail">
      <span aria-hidden="true">{complete ? '✓ Exit 0' : 'Linux · Bash'}</span>
      {!complete && <button type="button" onClick={() => { moveFocus.current = true; setIndex(finalIndex); }}>Skip animation</button>}
    </div>
    <span className="sr-only" role="status">{complete ? 'Installer replay complete. The dockdock welcome banner and version are displayed.' : ''}</span>
  </div>;
}

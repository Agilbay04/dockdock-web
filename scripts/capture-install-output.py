"""Normalize only the disposable home path in a verified Linux installer capture."""
import json
import sys
from pathlib import Path

capture, home, version, about = sys.argv[1:]
raw = Path(capture).read_text()
canonical = Path(about).read_text()
lines = raw.splitlines()
if not raw.startswith(canonical + '\n') or lines[19] != f'dockdock {version}':
    raise SystemExit('Installer banner does not match dockdock --about and the pinned version')
if len(lines) != 24 or lines[21] != f'Install: installed at {home}/.local/bin/dockdock' or lines[22] != 'PATH: registered for bash' or not lines[23].startswith('Next: open a new terminal, then run dockdock --version'):
    raise SystemExit('Expected a clean Bash installation with three completion messages')
lines[21] = 'Install: installed at /home/demo/.local/bin/dockdock'
data = {'version': version, 'output': '\n'.join(lines) + '\n'}
Path(__file__).resolve().parents[1].joinpath('src/install-output.json').write_text(json.dumps(data, indent=2) + '\n')

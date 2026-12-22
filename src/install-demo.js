import capture from './install-output.json' with { type: 'json' };

export const installOutput = capture.output;
export const demoCommand = `python3 ./install-online.py --version ${capture.version}`;

/** @typedef {'typing' | 'running' | 'reveal' | 'complete'} Phase */
/** @typedef {{ command: string, output: string, phase: Phase, delay: number }} Frame */

export function createInstallFrames() {
  /** @type {Frame[]} */
  const frames = [];
  for (let i = 0; i <= demoCommand.length; i += 1) {
    frames.push({ command: demoCommand.slice(0, i), output: '', phase: 'typing', delay: i === 0 ? 170 : 24 });
  }
  frames.push({ command: demoCommand, output: '', phase: 'running', delay: 640 });
  const lines = installOutput.split('\n');
  for (let i = 2; i <= 18; i += 2) {
    frames.push({ command: demoCommand, output: lines.slice(0, i).join('\n'), phase: 'reveal', delay: 40 });
  }
  frames.push({ command: demoCommand, output: installOutput, phase: 'complete', delay: 0 });
  return frames;
}

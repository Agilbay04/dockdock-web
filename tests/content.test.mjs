import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { captures, install, release, repo } from '../src/product.js';
import { createInstallFrames, demoCommand, installOutput } from '../src/install-demo.js';

const root = new URL('../public/', import.meta.url);

test('install replay finishes with the complete 18-by-52 ASCII logo and release version', () => {
  const lines = installOutput.split('\n');
  assert.deepEqual(lines.slice(0, 18).map(line => line.length), Array(18).fill(52));
  assert.match(lines[0], /##.*##/);
  assert.equal(lines[18], '');
  assert.equal(lines[19], `dockdock ${release.tag}`);
  assert.match(installOutput, /\nInstall: installed at \/home\/demo\/\.local\/bin\/dockdock\nPATH: registered for bash\nNext: /);
  const frames = createInstallFrames();
  assert.equal(frames[0].command, '');
  assert.equal(frames[0].output, '');
  assert.ok(frames.some(frame => frame.command.length > 0 && frame.command.length < demoCommand.length));
  assert.ok(frames.some(frame => frame.output.length > 0 && frame.output.length < installOutput.length));
  assert.deepEqual(frames.at(-1), { command: demoCommand, output: installOutput, phase: 'complete', delay: 0 });
  assert.equal(frames.filter(frame => frame.phase === 'complete').length, 1);
});

test('the tab icon is a real, multi-size ICO and the site retains the official whale', async () => {
  const icon = await readFile(new URL('favicon.ico', root));
  assert.equal(icon.readUInt16LE(0), 0);
  assert.equal(icon.readUInt16LE(2), 1);
  assert.equal(icon.readUInt16LE(4), 4);
  assert.deepEqual([0, 1, 2, 3].map(index => icon[6 + 16 * index]), [16, 32, 48, 64]);
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /rel="icon"[^>]+href="\.\/favicon\.ico"/);
  const originalMark = await readFile(new URL('images/whale.png', root));
  const { createHash } = await import('node:crypto');
  assert.equal(createHash('sha256').update(originalMark).digest('hex'), '1f702313efb3e69d69659dc3079addc8ac800d03e02d05210cd8b6032813ca85');
});

test('the gallery uses unique, locally available product captures', async () => {
  assert.equal(captures.length, 4);
  assert.equal(new Set(captures.map(({ image }) => image)).size, captures.length);
  for (const { image, alt } of captures) {
    assert.ok(alt.length > 15);
    assert.equal((await readFile(new URL(image, root))).subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  }
});

test('platform commands use the correct official helper without piping to a shell', () => {
  assert.deepEqual(install.map(({ id }) => id), ['linux', 'macos', 'windows']);
  for (const { id, commands, downloads } of install) {
    const helper = id === 'windows' ? 'install-online.ps1' : 'install-online.py';
    assert.ok(commands[0].includes(`${repo}/releases/latest/download/${helper}`));
    assert.ok(commands[1].includes(helper));
    assert.equal(commands.length, 2);
    assert.ok(!commands.join('\n').includes('|'));
    for (const [arch, url] of Object.entries(downloads)) {
      assert.ok(url.startsWith(`${repo}/releases/download/${release.tag}/dockdock_${release.tag}_`));
      assert.ok(url.endsWith(`${arch}.${id === 'windows' ? 'zip' : 'tar.gz'}`));
    }
  }
});

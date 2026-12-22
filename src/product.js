export const repo = 'https://github.com/Agilbay04/dockdock';
export const release = { tag: 'v1.5.0', url: `${repo}/releases/tag/v1.5.0` };
export const docs = `${repo}/blob/${release.tag}/INSTALL.md`;
export const captures = [
  { id: 'containers', label: 'Containers', image: 'images/containers.png', width: 1325, height: 866, alt: 'dockdock terminal dashboard with a running Redis container selected', caption: 'Browse running and stopped containers and inspect their state, health, and ports.' },
  { id: 'compose', label: 'Compose source', image: 'images/compose-preview.png', width: 1325, height: 866, alt: 'Read-only Compose source preview inside the dockdock terminal interface', caption: 'Preview Compose YAML before editing. Saving a file does not apply the project.' },
  { id: 'ssh', label: 'SSH review', image: 'images/ssh-review.png', width: 1298, height: 686, alt: 'Remote Compose Down review with Cancel selected and private paths redacted', caption: 'Review the target server and files before running a Compose action. Cancel is selected by default.' },
  { id: 'disk', label: 'Disk usage', image: 'images/disk-usage.png', width: 1325, height: 866, alt: 'dockdock Disk Usage view listing Docker images, containers, volumes and build cache', caption: 'See usage and reclaimable space for images, containers, volumes, and build cache.' },
];

const latest = `${repo}/releases/latest/download`;
const unixCommands = [
  `curl --fail --location --proto '=https' --output install-online.py ${latest}/install-online.py`,
  'python3 ./install-online.py',
];
const platforms = [
  { id: 'linux', label: 'Linux', platform: 'linux', extension: 'tar.gz', shell: 'bash', requirements: 'Requires curl and Python 3 for the installer.' },
  { id: 'macos', label: 'macOS', platform: 'darwin', extension: 'tar.gz', shell: 'zsh', requirements: 'Requires curl and Python 3 for the installer. macOS binaries are not notarized.' },
  { id: 'windows', label: 'Windows', platform: 'windows', extension: 'zip', shell: 'powershell', requirements: 'Run the commands in PowerShell. If execution is blocked, follow the manual installation guide.' },
];
export const install = platforms.map(({ id, platform, extension, ...rest }) => ({
  id, ...rest,
  commands: id === 'windows' ? [
    `Invoke-WebRequest -UseBasicParsing -Uri '${latest}/install-online.ps1' -OutFile '.\\install-online.ps1'`,
    '.\\install-online.ps1',
  ] : unixCommands,
  downloads: {
    amd64: `${release.url.replace('/tag/', '/download/')}/dockdock_${release.tag}_${platform}_amd64.${extension}`,
    arm64: `${release.url.replace('/tag/', '/download/')}/dockdock_${release.tag}_${platform}_arm64.${extension}`,
  },
}));

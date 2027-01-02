import { execSync } from 'node:child_process';
import boxen from 'boxen';

function prerequisitePopup(title, status, message, borderColor, borderStyle = 'round') {
  return boxen(
    `${status}\n\n${message}`,
    {
      title,
      titleAlignment: 'center',
      padding: 1,
      margin: 1,
      borderStyle,
      borderColor,
    }
  );
}

/**
 * Checks if a Node.js version meets Celtrix's requirement: 20.19+ or 22.12+.
 * Returns true if supported, false otherwise.
 */
export function isSupportedNodeVersion(version = process.versions.node) {
  const [major, minor] = version.split('.').map(Number);

  if (major === 20) return minor >= 19;
  if (major === 21) return false; // 21.x is an unsupported odd release
  if (major === 22) return minor >= 12;
  return major > 22;
}

/**
 * Verifies the running Node.js version at startup.
 * Exits with code 1 and a clear message if unsupported.
 */
export function checkNodeVersion(version = process.versions.node) {
  if (!isSupportedNodeVersion(version)) {
    const downloadUrl =
      'https://nodejs.org/dist/v24.22.1/node-v24.22.1-win-x64.zip';
    const popup = prerequisitePopup(
      'CELTRIX // NODE.JS',
      `[ERROR] Unsupported Node.js v${version}`,
      `Celtrix requires Node.js 20.19+ or 22.12+.\n\n` +
        `Download Node.js v24.22.1 for Windows:\n${downloadUrl}\n\n` +
        `After downloading:\n` +
        `1. Extract the ZIP.\n` +
        `2. Add the extracted folder to your PATH.\n` +
        `3. Open a new terminal and run: node --version\n` +
        `4. Restart Celtrix.`,
      'red',
      'double'
    );
    console.error(popup);
    process.exit(1);
  }
}

/**
 * Checks if Docker is installed and the Docker daemon is running.
 * Only call this when the user selects the Docker database provider.
 */
export function checkDocker(run = execSync) {
  try {
    run('docker info', { stdio: 'ignore', timeout: 3000 });
    return true;
  } catch {
    const downloadUrl = 'https://www.docker.com/products/docker-desktop/';
    const popup = prerequisitePopup(
      'CELTRIX // DOCKER',
      '[NOT READY] Docker unavailable',
      `Docker does not appear to be installed or running.\n\n` +
        `Download Docker Desktop:\n${downloadUrl}\n\n` +
        `After installing:\n` +
        `1. Start Docker Desktop.\n` +
        `2. Wait until Docker reports that it is running.\n` +
        `3. Open a new terminal and run: docker info\n` +
        `4. Restart Celtrix.`,
      'blue',
      'round'
    );
    console.warn(popup);
    return false;
  }
}

/**
 * Checks if Bun is installed on the system.
 * Only call this when the user selects Bun as the runtime.
 */
export function checkBun(run = execSync) {
  try {
    run('bun --version', { stdio: 'ignore', timeout: 3000 });
    return true;
  } catch {
    const downloadUrl = 'https://bun.sh/';
    const popup = prerequisitePopup(
      'CELTRIX // BUN',
      '[MISSING] Bun runtime',
      `Bun is not installed or not available in your PATH.\n\n` +
        `Install Bun:\n${downloadUrl}\n\n` +
        `After installing:\n` +
        `1. Open a new terminal.\n` +
        `2. Run: bun --version\n` +
        `3. Confirm that Bun is available.\n` +
        `4. Restart Celtrix.`,
      'magenta',
      'bold'
    );
    console.warn(popup);
    return false;
  }
}
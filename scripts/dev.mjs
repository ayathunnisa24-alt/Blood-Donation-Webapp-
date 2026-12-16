import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const nodeExec = process.execPath;

const backend = spawn(nodeExec, [path.join(rootDir, 'server', 'server.js')], {
  cwd: rootDir,
  stdio: 'inherit',
  env: process.env,
});

const frontend = spawn(
  nodeExec,
  [path.join(rootDir, 'node_modules', 'webpack-cli', 'bin', 'cli.js'), 'serve', '--mode', 'development'],
  {
    cwd: rootDir,
    stdio: 'inherit',
    env: process.env,
  }
);

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

backend.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`Backend server exited with code ${code}`);
  }
});

frontend.on('exit', (code) => {
  backend.kill();
  process.exit(code ?? 0);
});

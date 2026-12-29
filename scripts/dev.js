// Lance l'API (port 3001) et le site (port 5173) en même temps : npm run dev
import { spawn } from 'node:child_process';

const node = process.execPath;
const children = [
  spawn(node, ['--watch', 'server/dev.js'], { stdio: 'inherit' }),
  spawn(node, ['node_modules/vite/bin/vite.js'], { stdio: 'inherit' }),
];
const stop = () => children.forEach((c) => c.kill());
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
children.forEach((c) => c.on('exit', (code) => { if (code) stop(); }));

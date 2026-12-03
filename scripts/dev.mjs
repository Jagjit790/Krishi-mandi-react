import { spawn } from "node:child_process";

const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

const backend = spawn(npmCmd, ["--prefix", "server", "run", "dev"], {
  stdio: "inherit",
  shell: isWin,
});

const frontend = spawn(npmCmd, ["run", "dev:client"], {
  stdio: "inherit",
  shell: isWin,
});

function shutdown(code = 0) {
  if (!backend.killed) backend.kill();
  if (!frontend.killed) frontend.kill();
  process.exit(code);
}

backend.on("exit", (code) => {
  if (code && code !== 0) shutdown(code);
});

frontend.on("exit", (code) => {
  shutdown(code ?? 0);
});

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

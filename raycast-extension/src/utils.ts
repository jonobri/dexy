import { execFile, execFileSync } from "child_process";
import { existsSync } from "fs";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

// Raycast doesn't inherit the shell's PATH, so look where Homebrew installs.
const DEXY_PATHS = ["/opt/homebrew/bin/dexy", "/usr/local/bin/dexy"];

export function isDexyOn(): boolean {
  return /SleepDisabled\s+1/.test(execFileSync("/usr/bin/pmset", ["-g"], { encoding: "utf8" }));
}

async function setDexy(on: boolean): Promise<void> {
  const dexy = DEXY_PATHS.find((path) => existsSync(path));
  if (!dexy) throw new Error("not installed (brew install jonobri/tap/dexy)");

  try {
    await execFileAsync(dexy, [on ? "on" : "off"]);
  } catch {
    // There is no terminal to type a password into, so sudo fails without setup-sudo.
    throw new Error("couldn't change sleep settings. Run `dexy setup-sudo` once.");
  }
  if (isDexyOn() !== on) throw new Error("sleep setting didn't change");
}

export const turnOn = () => setDexy(true);
export const turnOff = () => setDexy(false);

export async function toggle(): Promise<boolean> {
  const on = !isDexyOn();
  await setDexy(on);
  return on;
}

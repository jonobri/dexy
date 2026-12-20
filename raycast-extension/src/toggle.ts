import { environment, LaunchType, showHUD } from "@raycast/api";
import { refresh } from "./refresh";
import { toggle } from "./utils";

export default async function Command() {
  // The minute-by-minute background run only updates the text. It must never toggle.
  if (environment.launchType === LaunchType.Background) {
    await refresh();
    return;
  }
  try {
    const isNowOn = await toggle();
    await refresh();
    await showHUD(isNowOn ? "dexy ON 💊 — Mac will stay awake" : "dexy OFF — normal sleep restored");
  } catch (error) {
    await showHUD(`dexy: ${(error as Error).message}`);
  }
}

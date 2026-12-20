import { showHUD } from "@raycast/api";
import { isDexyOn, turnOff } from "./utils";

export default async function Command() {
  if (!isDexyOn()) {
    await showHUD("dexy: already OFF");
    return;
  }
  try {
    await turnOff();
    await showHUD("dexy OFF — normal sleep restored");
  } catch (error) {
    await showHUD(`dexy: ${(error as Error).message}`);
  }
}

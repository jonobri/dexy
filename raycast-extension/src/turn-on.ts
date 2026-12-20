import { showHUD } from "@raycast/api";
import { isDexyOn, turnOn } from "./utils";

export default async function Command() {
  if (isDexyOn()) {
    await showHUD("dexy: already ON");
    return;
  }
  try {
    await turnOn();
    await showHUD("dexy ON 💊 — Mac will stay awake");
  } catch (error) {
    await showHUD(`dexy: ${(error as Error).message}`);
  }
}

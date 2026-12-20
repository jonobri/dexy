import { showHUD } from "@raycast/api";
import { toggle } from "./utils";

export default async function Command() {
  try {
    const isNowOn = await toggle();
    await showHUD(isNowOn ? "dexy ON 💊 — Mac will stay awake" : "dexy OFF — normal sleep restored");
  } catch (error) {
    await showHUD(`dexy: ${(error as Error).message}`);
  }
}

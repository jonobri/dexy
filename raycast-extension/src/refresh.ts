import { environment, launchCommand, LaunchType, updateCommandMetadata } from "@raycast/api";
import { isDexyOn } from "./utils";

/** Redraws the on/off text beside the dexy command, and the menu bar pill. */
export async function refresh(): Promise<void> {
  for (const name of ["toggle", "menu-bar"]) {
    if (name === environment.commandName) continue;
    try {
      await launchCommand({ name, type: LaunchType.Background });
    } catch {
      // The command is switched off in Raycast settings.
    }
  }
  // A command can only rename its own subtitle.
  if (environment.commandName === "toggle") {
    await updateCommandMetadata({ subtitle: isDexyOn() ? "On 💊" : "Off" });
  }
}

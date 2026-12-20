import { MenuBarExtra, showHUD } from "@raycast/api";
import { useState } from "react";
import { refresh } from "./refresh";
import { isDexyOn, turnOff, turnOn } from "./utils";

export default function Command() {
  const [isOn, setIsOn] = useState(isDexyOn);
  const [isLoading, setIsLoading] = useState(false);

  const handleOn = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await turnOn();
      setIsOn(true);
      await refresh();
      await showHUD("dexy ON — Mac will stay awake");
    } catch (error) {
      await showHUD(`dexy: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOff = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await turnOff();
      setIsOn(false);
      await refresh();
      await showHUD("dexy OFF — normal sleep restored");
    } catch (error) {
      await showHUD(`dexy: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MenuBarExtra
      icon={isOn ? "command-icon.png" : "pill-off.png"}
      tooltip={isOn ? "dexy: ON — wide awake" : "dexy: OFF — normal sleep"}
      isLoading={isLoading}
    >
      <MenuBarExtra.Item title={isOn ? "● Wide awake" : "○ Normal sleep"} />
      <MenuBarExtra.Separator />
      {!isOn && <MenuBarExtra.Item title="Turn On — stay awake" onAction={handleOn} />}
      {isOn && <MenuBarExtra.Item title="Turn Off — restore sleep" onAction={handleOff} />}
    </MenuBarExtra>
  );
}

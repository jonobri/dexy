import { MenuBarExtra, showHUD } from "@raycast/api";
import { useEffect, useState } from "react";
import { isDexyOn, turnOff, turnOn } from "./utils";

export default function Command() {
  const [isOn, setIsOn] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsOn(isDexyOn());
  }, []);

  const handleOn = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await turnOn();
      setIsOn(true);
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
      await showHUD("dexy OFF — normal sleep restored");
    } catch (error) {
      await showHUD(`dexy: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  if (isOn === null) return null;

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

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    notifyListeners();
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Ignore SW registration errors in unsupported environments
      });
    });
  }
}

export type DevicePlatform = "ios" | "android" | "desktop";

function detectPlatform(): DevicePlatform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  if (/iPad|iPhone|iPod/.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

function checkIsStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

export function usePwaInstall() {
  const [canPrompt, setCanPrompt] = useState(() => deferredInstallPrompt !== null);
  const [isInstalled, setIsInstalled] = useState(() => checkIsStandalone());
  const [platform] = useState<DevicePlatform>(() => detectPlatform());

  useEffect(() => {
    const sync = () => {
      setCanPrompt(deferredInstallPrompt !== null);
      setIsInstalled(checkIsStandalone());
    };
    listeners.add(sync);

    const mq = window.matchMedia("(display-mode: standalone)");
    const onMqChange = () => setIsInstalled(checkIsStandalone());
    mq.addEventListener?.("change", onMqChange);

    return () => {
      listeners.delete(sync);
      mq.removeEventListener?.("change", onMqChange);
    };
  }, []);

  const promptInstall = async (): Promise<"accepted" | "dismissed" | "manual"> => {
    if (!deferredInstallPrompt) {
      return "manual";
    }
    try {
      await deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === "accepted") {
        deferredInstallPrompt = null;
        setCanPrompt(false);
        setIsInstalled(true);
      }
      return choice.outcome;
    } catch {
      return "manual";
    }
  };

  return {
    canPrompt,
    isInstalled,
    platform,
    promptInstall,
  };
}

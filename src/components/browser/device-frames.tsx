"use client";

import { ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { TabletFrame } from "@/components/sections/tablet-frame";

export type DeviceType = "phone" | "tablet";

/** Width (px) the website is rendered at inside each device, then scaled down to fit the screen. */
export const DEVICE_VIRTUAL_WIDTH: Record<DeviceType, number> = {
  phone: 390,
  tablet: 1100,
};

/**
 * Detects the default device from the visitor's screen:
 *   phone screens (< 640px)  -> phone
 *   everything else          -> tablet (the original hero look)
 * `isCompact` is true below 1024px, where the stacked mobile layout is used instead of the pinned desktop stage.
 * Updates live, so switching the device in Chrome DevTools or rotating a phone is followed instantly.
 */
export function useAutoDevice(): { device: DeviceType; ready: boolean; isCompact: boolean } {
  const [state, setState] = useState<{ device: DeviceType; ready: boolean; isCompact: boolean }>({
    device: "tablet",
    ready: false,
    isCompact: false,
  });

  useEffect(() => {
    const read = () => {
      const w = window.innerWidth;
      const device: DeviceType = w < 640 ? "phone" : "tablet";
      const isCompact = w < 1024;
      setState((prev) =>
        prev.ready && prev.device === device && prev.isCompact === isCompact
          ? prev
          : { device, ready: true, isCompact }
      );
    };
    read();
    window.addEventListener("resize", read);
    window.addEventListener("orientationchange", read);
    return () => {
      window.removeEventListener("resize", read);
      window.removeEventListener("orientationchange", read);
    };
  }, []);

  return state;
}

/** Portrait smartphone with side buttons and a dynamic island. */
export function PhoneFrame({
  children,
  className,
  inset = true,
}: {
  children: ReactNode;
  className?: string;
  /** true: content starts below the island/status area. false: full-bleed (caller handles the top inset) */
  inset?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative mx-auto w-[min(100%,290px)] p-2.5 rounded-[46px] transition-colors duration-300",
        "bg-gradient-to-br from-slate-100 via-slate-200 to-slate-300 dark:from-[#2e374d] dark:via-[#1c2235] dark:to-[#0f1424]",
        "border border-slate-300/80 dark:border-white/15 ring-1 ring-white/90 dark:ring-white/10",
        className
      )}
    >
      {/* Side buttons */}
      <div className="absolute -left-[4px] top-24 h-8 w-[4px] rounded-l-[3px] bg-slate-300 dark:bg-slate-700 pointer-events-none" />
      <div className="absolute -left-[4px] top-36 h-12 w-[4px] rounded-l-[3px] bg-slate-300 dark:bg-slate-700 pointer-events-none" />
      <div className="absolute -left-[4px] top-52 h-12 w-[4px] rounded-l-[3px] bg-slate-300 dark:bg-slate-700 pointer-events-none" />
      <div className="absolute -right-[4px] top-40 h-16 w-[4px] rounded-r-[3px] bg-slate-300 dark:bg-slate-700 pointer-events-none" />

      <div className="relative w-full aspect-[9/18.5] overflow-hidden rounded-[36px] bg-[#0c1020] dark:bg-[#070913] border border-slate-800/80 dark:border-white/[0.08] shadow-[inset_0_0_12px_rgba(0,0,0,0.35)]">
        {/* Dynamic island */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-40 h-5 w-20 rounded-full bg-black pointer-events-none flex items-center justify-end pr-2">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400/40" />
        </div>

        {/* Screen content, pushed below the island / status area */}
        <div className={cn("absolute inset-0", inset ? "pt-8 bg-slate-50 dark:bg-[#0c1020]" : "bg-black")}>{children}</div>

        {/* Home indicator */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 z-40 h-1 w-24 rounded-full bg-slate-900/40 dark:bg-white/40 pointer-events-none" />

        {/* Glass sheen */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.12] z-30" />
      </div>
    </div>
  );
}


/** Renders the right frame for the selected device. The children are the screen content. */
export function DeviceShell({
  device,
  children,
  frameClassName,
  tabletAspect = "aspect-[16/10]",
  showButtons = false,
  phoneClassName,
}: {
  device: DeviceType;
  children: ReactNode;
  /** Class on the frame element itself (e.g. "tablet-3d-tilted shadow-2xl") */
  frameClassName?: string;
  tabletAspect?: string;
  showButtons?: boolean;
  phoneClassName?: string;
}) {
  if (device === "phone") {
    return (
      <PhoneFrame inset={false} className={cn(phoneClassName, frameClassName)}>
        {children}
      </PhoneFrame>
    );
  }
  return (
    <TabletFrame
      className={frameClassName}
      aspectRatio={tabletAspect}
      showCamera
      showButtons={showButtons}
    >
      {children}
    </TabletFrame>
  );
}
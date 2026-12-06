import { isNativeApp } from "./native";

export type DeviceKind = "phone" | "tablet" | "desktop";

export type DeviceProfile = {
  kind: DeviceKind;
  native: boolean;
  coarse: boolean;
  width: number;
  height: number;
  portrait: boolean;
};

export function readDevice(): DeviceProfile {
  if (typeof window === "undefined") {
    return { kind: "desktop", native: false, coarse: false, width: 1280, height: 800, portrait: false };
  }
  const width = window.innerWidth;
  const height = window.innerHeight;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const native = isNativeApp();
  const portrait = height >= width;
  let kind: DeviceKind = "desktop";
  if ((native && portrait) || width < 768 || (native && width < 840)) kind = "phone";
  else if (width < 1100 || (native && width < 1200)) kind = "tablet";
  return {
    kind,
    native,
    coarse: coarse || native,
    width,
    height,
    portrait,
  };
}

export function applyViewportBox() {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const view = window.visualViewport;
  const height = Math.round(view?.height || window.innerHeight || 0);
  const offset = Math.round(Math.max(0, view?.offsetTop || 0));
  const inset = view ? Math.max(0, Math.round(window.innerHeight - view.height - view.offsetTop)) : 0;
  const root = document.documentElement;
  if (height > 0) root.style.setProperty("--app-height", `${height}px`);
  root.style.setProperty("--app-offset", `${offset}px`);
  root.style.setProperty("--keyboard-inset", `${inset}px`);
}

export function applyDevice(profile: DeviceProfile = readDevice()) {
  if (typeof document === "undefined") return profile;
  const root = document.documentElement;
  root.dataset.device = profile.kind;
  root.dataset.native = profile.native ? "true" : "false";
  root.dataset.orientation = profile.portrait ? "portrait" : "landscape";
  applyViewportBox();
  return profile;
}

export function pageFitScale(
  availWidth: number,
  availHeight: number,
  pageWidthIn: number,
  pageHeightIn: number,
  kind: DeviceKind,
) {
  const dpi = 96;
  const pageW = Math.max(1, pageWidthIn) * dpi;
  const pageH = Math.max(1, pageHeightIn) * dpi;
  const gutter = kind === "phone" ? 20 : kind === "tablet" ? 36 : 56;
  const widthScale = (availWidth - gutter) / pageW;
  const heightScale = (availHeight - gutter) / pageH;
  const raw = Math.min(widthScale, heightScale);
  const cap = kind === "desktop" ? 1 : 1.08;
  const floor = kind === "phone" ? 0.22 : 0.28;
  if (!Number.isFinite(raw) || raw <= 0) return kind === "phone" ? 0.42 : 1;
  return Math.min(cap, Math.max(floor, raw));
}

if (typeof window !== "undefined") applyDevice();


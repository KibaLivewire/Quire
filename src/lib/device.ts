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
  const shortSide = Math.min(width, height);
  const portrait = height >= width;
  let kind: DeviceKind = "desktop";
  // Classify a native phone by its shorter side, not the side that happens
  // to be on top. A landscape phone is still a phone; treating the wide
  // side as a tablet applied a height-fit and the page zoomed all the way out.
  if (native) {
    if (shortSide < 560) kind = "phone";
    else if (shortSide < 1000) kind = "tablet";
  } else if (width < 768 || (coarse && shortSide < 520)) kind = "phone";
  else if (width < 1100) kind = "tablet";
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
  const inner = Math.round(window.innerHeight || 0);
  const viewH = Math.round(view?.height || 0);
  const rawInset = view ? Math.max(0, Math.round(inner - view.height - (view.offsetTop || 0))) : 0;
  const keyboard = rawInset > 48;
  // A visual viewport of a few dozen pixels is what Android reports before
  // the first real layout. Trusting it sizes the desk to the menu bar and
  // leaves the rest of the phone black until the keyboard opens.
  let height = inner || viewH;
  if (viewH > 0 && inner > 0 && (keyboard || viewH >= inner * 0.55)) height = Math.min(viewH, inner);
  const root = document.documentElement;
  if (height > 0) root.style.setProperty("--app-height", `${height}px`);
  root.style.setProperty("--app-offset", "0px");
  root.style.setProperty("--keyboard-inset", `${keyboard ? rawInset : 0}px`);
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
  // A phone page is taller than the screen. Fitting the height makes the
  // sheet unreadably small, and rotation makes that fit even smaller.
  // Fit the width; the writer scrolls the rest.
  const raw = kind === "phone" ? widthScale : Math.min(widthScale, heightScale);
  const cap = kind === "desktop" ? 1 : 1.08;
  const floor = kind === "phone" ? 0.22 : 0.28;
  if (!Number.isFinite(raw) || raw <= 0) return kind === "phone" ? 0.42 : 1;
  return Math.min(cap, Math.max(floor, raw));
}

if (typeof window !== "undefined") applyDevice();


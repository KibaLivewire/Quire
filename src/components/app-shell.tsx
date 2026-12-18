import { useEffect, useRef, useState } from "react";
import { Toaster } from "sonner";
import { BootLeaves } from "@/components/boot-leaves";
import { EditorPane } from "@/components/editor-pane";
import { MenuBar } from "@/components/menu-bar";
import { NoteList } from "@/components/note-list";
import { NotebookRail } from "@/components/notebook-rail";
import { PrintPreview } from "@/components/print-preview";
import { LockDialogHost } from "@/components/lock-gate";
import { QuillPanel } from "@/components/quill-panel";
import { RecipeChooserHost, openRecipeChooser } from "@/components/recipe-chooser";
import { SettingsPanel } from "@/components/settings-panel";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import { startAmbient, stopAmbient, toggleAmbientMute } from "@/lib/ambient";
import { initNativeShell } from "@/lib/native";
import { peekBoot } from "@/lib/boot-peek";
import { applyDevice, applyViewportBox, readDevice } from "@/lib/device";
import { applyTheme } from "@/lib/theme";
import { stopSharedReading } from "@/components/read-back-chip";
import { getActiveEditor } from "@/lib/editor-commands";
import { hydrateAppVersion, isOpenableUrl, notifyDesktopFlushDone, onDesktopFlushRequest, openExternal } from "@/lib/desktop";
import { flushNotebookPersist, useNotebookStore } from "@/lib/store";
import { flushPendingEdits } from "@/lib/pending-save";
import { sanitizePluginCss } from "@/lib/sanitize-html";
import { cn } from "@/lib/utils";

export function AppShell() {
  useEffect(() => {
    hydrateAppVersion();
    const peek = peekBoot();
    applyTheme(peek.theme, peek.custom ? [peek.custom] : []);
    applyDevice();
    applyViewportBox();
    const onResize = () => {
      applyDevice();
      applyViewportBox();
      setPhone(readDevice().kind === "phone");
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const viewport = window.visualViewport;
    onResize();
    const soon = window.setTimeout(onResize, 80);
    const later = window.setTimeout(onResize, 400);
    const frame = window.requestAnimationFrame(onResize);
    viewport?.addEventListener("resize", onResize);
    viewport?.addEventListener("scroll", onResize);
    return () => {
      window.clearTimeout(soon);
      window.clearTimeout(later);
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      viewport?.removeEventListener("resize", onResize);
      viewport?.removeEventListener("scroll", onResize);
    };
  }, []);

  const focusMode = useNotebookStore((s) => s.focusMode);
  const setFocusMode = useNotebookStore((s) => s.setFocusMode);
  const prefs = useNotebookStore((s) => s.prefs);
  const setPrefs = useNotebookStore((s) => s.setPrefs);
  const hasHydrated = useNotebookStore((s) => s.hasHydrated);
  const hydrateFailed = useNotebookStore((s) => s.hydrateFailed);
  const [notebooksOpen, setNotebooksOpen] = useState(false);
  const [phone, setPhone] = useState(() => typeof window !== "undefined" && readDevice().kind === "phone");
  const [phoneTab, setPhoneTab] = useState<"page" | "pages" | "desk">("page");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [booting, setBooting] = useState(true);
  const bootingRef = useRef(true);
  bootingRef.current = booting;

  useEffect(() => {
    function onDocLink(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.closest(".ProseMirror")) return;
      event.preventDefault();
      if (!(event.metaKey || event.ctrlKey || event.altKey)) return;
      const raw = link.getAttribute("href") || "";
      if (isOpenableUrl(raw)) void openExternal(raw);
    }
    document.addEventListener("click", onDocLink);
    return () => document.removeEventListener("click", onDocLink);
  }, []);

  useEffect(() => {
    void useNotebookStore.persist.rehydrate();
    void initNativeShell();
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    const words = useNotebookStore.getState().prefs.dictionary ?? [];
    for (const word of words) void window.quire?.addSpellWord?.(word);
  }, [hasHydrated]);

  useEffect(() => {
    if (!hasHydrated) return;
    if (prefs.ambient === false) {
      stopAmbient();
      return;
    }
    if (prefs.bootLeaves === false || !booting) {
      void startAmbient(prefs.ambientVolume ?? 0.22, prefs.theme);
    }
  }, [hasHydrated, prefs.ambient, prefs.ambientVolume, prefs.theme, prefs.bootLeaves, booting]);

  useEffect(() => {
    if (!hasHydrated) return;
    applyTheme(prefs.theme, prefs.customThemes ?? []);
  }, [hasHydrated, prefs.theme, prefs.customThemes]);

  useEffect(() => {
    document.documentElement.dataset.inkOnly = prefs.inkOnly ? "true" : "false";
    document.documentElement.dataset.focusMode = focusMode ? "true" : "false";
    if (prefs.inkOnly) {
      const editor = getActiveEditor();
      if (editor?.isActive("image")) {
        editor.commands.setTextSelection(editor.state.selection.from);
      }
    }
  }, [prefs.inkOnly, focusMode]);

  useEffect(() => {
    let chain: Promise<void> = Promise.resolve();
    function flushPersist(): Promise<boolean> {
      const run = chain.then(async () => {
        flushPendingEdits();
        stopSharedReading();
        try {
          await flushNotebookPersist();
          return true;
        } catch {
          try {
            await flushNotebookPersist();
            return true;
          } catch {
            return false;
          }
        }
      });
      chain = run.then(
        () => undefined,
        () => undefined,
      );
      return run;
    }

    function onQuit() {
      void flushPersist().finally(() => {
        window.dispatchEvent(new Event("quire-flush-finished"));
      });
    }

    function onVisibility() {
      if (document.visibilityState === "hidden") void flushPersist();
    }

    window.addEventListener("beforeunload", onQuit);
    window.addEventListener("pagehide", onQuit);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("quire-flush-now", onQuit);
    const stopFlushListener = onDesktopFlushRequest(async () => {
      const ok = await flushPersist();
      notifyDesktopFlushDone(ok);
    });

    return () => {
      window.removeEventListener("beforeunload", onQuit);
      window.removeEventListener("pagehide", onQuit);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("quire-flush-now", onQuit);
      stopFlushListener();
    };
  }, []);

  useEffect(() => {
    const id = "quire-plugin-css";
    const css = (prefs.plugins ?? []).map((plugin) => sanitizePluginCss(plugin.css || "")).join("\n");
    let el = document.getElementById(id) as HTMLStyleElement | null;
    if (!css.trim()) {
      el?.remove();
      return;
    }
    if (!el) {
      el = document.createElement("style");
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = css;
  }, [prefs.plugins]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const meta = event.metaKey || event.ctrlKey;
      if (meta && event.key.toLowerCase() === "n" && !event.shiftKey) {
        event.preventDefault();
        openRecipeChooser({ mode: "create" });
        setPhoneTab("page");
      }
      if (event.key === "Escape") {
        if (bootingRef.current) {
          event.preventDefault();
          window.dispatchEvent(new Event("quire-boot-skip"));
          return;
        }
        if (useNotebookStore.getState().focusMode) {
          setFocusMode(false);
        }
      }
      if (meta && (event.key === "=" || event.key === "+")) {
        event.preventDefault();
        const zoom = useNotebookStore.getState().prefs.zoom;
        setPrefs({ zoom: Math.min(3, Math.round((zoom + 0.1) * 10) / 10) });
      }
      if (meta && event.key === "-") {
        event.preventDefault();
        const zoom = useNotebookStore.getState().prefs.zoom;
        setPrefs({ zoom: Math.max(0.4, Math.round((zoom - 0.1) * 10) / 10) });
      }
      if (meta && event.key === "0") {
        event.preventDefault();
        setPrefs({ zoom: 1 });
      }
      if (meta && event.key.toLowerCase() === "m") {
        event.preventDefault();
        toggleAmbientMute();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setFocusMode, setPrefs]);

  if (typeof document !== "undefined") {
    const root = document.documentElement;
    if (!phone) delete root.dataset.phoneTab;
    else root.dataset.phoneTab = focusMode ? "page" : phoneTab;
  }

  return (
    <TooltipProvider>
      <div className="quire-shell flex h-dvh flex-col overflow-hidden bg-paper text-ink">
        <div className={cn("max-md:overflow-x-auto", focusMode && "hidden")}>
          <MenuBar onOpenSettings={() => setSettingsOpen(true)} />
        </div>
        <div className="flex min-h-0 flex-1 overflow-hidden">
        <NotebookRail
          className={cn("quire-rail w-full shrink-0 md:w-52", !phone && focusMode && "hidden")}
          onOpenSettings={() => setSettingsOpen(true)}
          onSelect={() => {
            if (phone) setPhoneTab("pages");
          }}
        />
        <NoteList
          className={cn("quire-pages w-full shrink-0 md:w-72", !phone && focusMode && "hidden")}
          onOpenNote={() => setPhoneTab("page")}
          onOpenNotebooks={() => setPhoneTab("desk")}
        />
        {hydrateFailed ? (
          <div className="quire-editor flex min-w-0 flex-1 flex-col items-center justify-center px-6 text-center">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">The desk could not be read</h2>
            <p className="mt-2 max-w-sm text-pretty text-ink-muted">
              Close Quire and open it again. Do not keep typing — that would not be saved over the notebook already on this device.
            </p>
          </div>
        ) : hasHydrated ? (
        <EditorPane
          className="quire-editor min-w-0 flex-1"
          onBack={() => setPhoneTab("pages")}
          onOpenSettings={() => setSettingsOpen(true)}
        />
        ) : (
          <div className="quire-editor min-w-0 flex-1 bg-paper" />
        )}
        <QuillPanel />
        </div>
        {phone && !focusMode ? (
          <nav className="quire-phone-tabs grid shrink-0 grid-cols-3 border-t border-rule bg-paper-raised" aria-label="Open">
            {(
              [
                ["page", "Page"],
                ["pages", "Pages"],
                ["desk", "Desk"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={cn(
                  "py-2.5 text-sm",
                  phoneTab === id ? "font-semibold text-ink" : "text-ink-subtle",
                )}
                aria-current={phoneTab === id ? "page" : undefined}
                onClick={() => setPhoneTab(id)}
              >
                {label}
              </button>
            ))}
          </nav>
        ) : null}
      </div>

      {booting ? (
        <BootLeaves
          deskReady={hasHydrated}
          onDone={() => {
            setBooting(false);
            window.dispatchEvent(new Event("quire-desk-ready"));
          }}
        />
      ) : null}

      <Sheet open={notebooksOpen} onOpenChange={setNotebooksOpen}>
        <SheetContent side="left">
          <SheetTitle className="sr-only">Notebooks</SheetTitle>
          <NotebookRail
            className="safe-pad"
            onSelect={() => setNotebooksOpen(false)}
            onOpenSettings={() => {
              setNotebooksOpen(false);
              setSettingsOpen(true);
            }}
          />
        </SheetContent>
      </Sheet>

      <SettingsPanel open={settingsOpen} onOpenChange={setSettingsOpen} />
      <RecipeChooserHost />
      <PrintPreview />
      <LockDialogHost />

      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast:
              "bg-paper-raised text-ink border border-rule shadow-[var(--shadow-lift)] font-sans",
          },
        }}
      />
    </TooltipProvider>
  );
}

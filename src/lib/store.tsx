"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { act, readStore, seed, type Action, type Outcome } from "./logic";
import type { Bi, State } from "./types";
import { useLang } from "./i18n";

const KEY = "hr-store";
type Toast = { id: number; en: string; bn: string; bad?: boolean; undo?: () => void };
interface Store { s: State | null; do: (a: Action, quiet?: boolean, undo?: Action) => Outcome; reset: () => void; say: (b: Bi, bad?: boolean, undo?: () => void) => void }
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, set] = useState<State | null>(null); const ref = useRef<State | null>(null); const [toast, setToast] = useState<Toast | null>(null); const { lang } = useLang(); const n = useRef(0);
  const say = useCallback((b: Bi, bad?: boolean, undo?: () => void) => setToast({ id: ++n.current, ...b, bad, undo }), []);
  const save = useCallback((x: State) => { ref.current = x; set(x); try { localStorage.setItem(KEY, JSON.stringify(x)); } catch { say({ en: "This browser is not saving changes. They last until you close the tab.", bn: "এই ব্রাউজার কিছু রাখছে না। ট্যাব বন্ধ করলে মুছে যাবে।" }, true); } }, [say]);
  useEffect(() => {
    let raw: string | null = null; try { raw = localStorage.getItem(KEY); } catch {}
    const r = readStore(raw);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    save(r.s); if (r.broken) say({ en: "The saved data was damaged, so the demo data was loaded again.", bn: "রাখা তথ্য নষ্ট ছিল, তাই ডেমো তথ্য আবার আনা হয়েছে।" }, true);
    const f = (e: StorageEvent) => { if (e.key === KEY && e.newValue) { const q = readStore(e.newValue); if (!q.broken) { ref.current = q.s; set(q.s); } } }; addEventListener("storage", f); return () => removeEventListener("storage", f);
  }, [save, say]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), toast.undo ? 9000 : 6000); return () => clearTimeout(id); }, [toast]);
  const run = useCallback((a: Action, quiet?: boolean, undo?: Action): Outcome => { const cur = ref.current ?? seed(); const o = act(cur, a); if (o.err) { if (!quiet) say(o.err, true); return o; } save(o.s); if (o.ok && !quiet) say(o.ok, false, undo ? () => { const u = act(ref.current!, undo); if (!u.err) save(u.s); say(u.err ?? u.ok ?? { en: "Undone.", bn: "ফেরানো হয়েছে।" }, !!u.err); } : undefined); return o; }, [save, say]);
  const reset = useCallback(() => { save(seed()); say({ en: "Demo data is back to the start.", bn: "ডেমো তথ্য আবার শুরুর মতো।" }); }, [save, say]);
  return (
    <Ctx.Provider value={{ s, do: run, reset, say }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        {toast && (
          <div key={toast.id} className={`pop pointer-events-auto flex max-w-lg items-center gap-3 rounded border-2 border-ink px-4 py-2 font-semibold shadow-lg ${toast.bad ? "bg-[#ffe9e6]" : "bg-white"}`}>
            <span className={`h-3 w-3 shrink-0 rotate-45 ${toast.bad ? "bg-red" : "bg-mustard"}`} aria-hidden /><span>{toast[lang]}</span>
            {toast.undo && <button className="min-h-11 px-2 text-indigo underline" onClick={() => { toast.undo!(); }}>{lang === "bn" ? "ফেরাও" : "Undo"}</button>}
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}
export function useStore() { const c = useContext(Ctx); if (!c) throw new Error("StoreProvider is missing"); return c; }

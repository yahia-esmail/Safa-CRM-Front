import { create } from "zustand";
import { persist } from "zustand/middleware";

type Dir = "ltr" | "rtl";

interface UiState {
  dir: Dir;
  setDir: (d: Dir) => void;
  toggleDir: () => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      dir: "ltr",
      setDir: (d) => {
        document.documentElement.dir = d;
        document.documentElement.lang = d === "rtl" ? "ar" : "en";
        set({ dir: d });
      },
      toggleDir: () => {
        const next: Dir = get().dir === "ltr" ? "rtl" : "ltr";
        document.documentElement.dir = next;
        document.documentElement.lang = next === "rtl" ? "ar" : "en";
        set({ dir: next });
      },
    }),
    { name: "safa-ui" },
  ),
);

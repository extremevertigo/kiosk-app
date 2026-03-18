import { create } from "zustand";
import { seedSchedule } from "../data/seedSchedule";
import type { ScheduleMatch, VenueType } from "../types/schedule";

type ScheduleState = {
  matches: ScheduleMatch[];
  load: () => void;
  addMatch: () => void;
  removeMatch: (id: string) => void;
  updateMatch: (id: string, patch: Partial<Omit<ScheduleMatch, "id">>) => void;
};

const STORAGE_KEY = "kiosk-schedule";

const createMatchId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `match-${Date.now()}`;
};

const persist = (matches: ScheduleMatch[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(matches));
};

const defaultMatch = (): ScheduleMatch => ({
  id: createMatchId(),
  date: "2026-03-22",
  opponent: "NEW GAME DAY - EDIT OPPONENT",
  venueType: "home",
  time: "NEW - SET TIME",
  location: "NEW - SET LOCATION",
});

const normalizeVenue = (value: string): VenueType =>
  value === "away" ? "away" : "home";

export const useScheduleStore = create<ScheduleState>((set) => ({
  matches: seedSchedule,
  load: () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw) as ScheduleMatch[];
      if (!Array.isArray(parsed)) return;
      set({ matches: parsed });
    } catch {
      // ignore invalid storage
    }
  },
  addMatch: () =>
    set((state) => {
      const next = [defaultMatch(), ...state.matches];
      persist(next);
      return { matches: next };
    }),
  removeMatch: (id) =>
    set((state) => {
      const next = state.matches.filter((match) => match.id !== id);
      persist(next);
      return { matches: next };
    }),
  updateMatch: (id, patch) =>
    set((state) => {
      const next = state.matches.map((match) =>
        match.id === id
          ? {
              ...match,
              ...patch,
              venueType: patch.venueType ? normalizeVenue(patch.venueType) : match.venueType,
            }
          : match
      );
      persist(next);
      return { matches: next };
    }),
}));

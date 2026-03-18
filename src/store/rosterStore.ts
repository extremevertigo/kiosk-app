import { create } from "zustand";
import { seedRoster } from "../data/seedRoster";
import type { Player, PlayerCategory } from "../types/roster";

type RosterState = {
  players: Player[];
  load: () => void;
  addPlayer: () => void;
  removePlayer: (id: string) => void;
  updatePlayer: (id: string, patch: Partial<Omit<Player, "id">>) => void;
};

const STORAGE_KEY = "kiosk-roster";

const createPlayerId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `player-${Date.now()}`;
};

const persist = (players: Player[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
};

const defaultPlayer = (category: PlayerCategory = "defense"): Player => ({
  id: createPlayerId(),
  name: "New Player",
  number: "00",
  image: "",
  category,
});

export const useRosterStore = create<RosterState>((set) => ({
  players: seedRoster,
  load: () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw) as Player[];
      if (!Array.isArray(parsed)) return;
      set({ players: parsed });
    } catch {
      // ignore invalid storage
    }
  },
  addPlayer: () =>
    set((state) => {
      const next = [...state.players, defaultPlayer()];
      persist(next);
      return { players: next };
    }),
  removePlayer: (id) =>
    set((state) => {
      const next = state.players.filter((player) => player.id !== id);
      persist(next);
      return { players: next };
    }),
  updatePlayer: (id, patch) =>
    set((state) => {
      const next = state.players.map((player) =>
        player.id === id ? { ...player, ...patch } : player
      );
      persist(next);
      return { players: next };
    }),
}));

import { create } from "zustand";

type ContentMap = Record<string, string>;

type ContentState = {
  content: ContentMap;
  updateContent: (id: string, value: string) => void;
  load: () => void;
};

const STORAGE_KEY = "kiosk-content";

const defaultContent: ContentMap = {
  "app.brandTitle": "ATHLETIC CLUB BOISE",
  "app.adminShortcut": "Admin",
  "app.adminEnabledPill": "Admin editing enabled",
  "app.logoutButton": "Logout",
  "app.a11y.title": "Accessibility",
  "app.a11y.fontSizeLabel": "Font Size",
  "app.a11y.reduceMotion": "Reduce Motion",
  "app.a11y.adjustColors": "Adjust Colors",
  "home.exploreButton": "Explore",
  "explore.teamRoster": "Team Roster",
  "explore.schedule": "Schedule",
  "admin.title": "Admin Login",
  "admin.passwordLabel": "Password",
  "admin.loginButton": "Log in",
  "admin.invalidPassword": "Invalid password",
  "search.title": "Search",
  "search.showingFor": "Showing results for:",
  "search.instructions": "Search for pages, players, or schedule matches.",
  "search.noResults": "No results found.",
  "detail.title": "Featured Exhibit",
  "detail.body": "This page demonstrates standard navigation and editable content regions.",
};

export const useContentStore = create<ContentState>((set) => ({
  content: defaultContent,
  updateContent: (id, value) =>
    set((state) => {
      const next = { ...state.content, [id]: value };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return { content: next };
    }),
  load: () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw);
      set({ content: parsed });
    } catch {
      // ignore invalid storage
    }
  },
}));

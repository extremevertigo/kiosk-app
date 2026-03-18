import type { ScheduleMatch, VenueType } from "../types/schedule";

const TEAM_NAMES = [
  "Portland Peak FC",
  "Spokane Strikers",
  "Treasure Valley United",
  "Salt Lake Knights",
  "Reno Rapids",
  "Tacoma Rangers",
  "Bozeman Thunder",
  "Eugene Storm",
  "Bend Atlas FC",
  "Missoula Riverhawks",
  "Seattle Harbor SC",
  "Yakima Valley FC",
];

const LOCATIONS = [
  "AC Boise Stadium",
  "Riverfront Park Field",
  "North Complex",
  "Mountain View Stadium",
  "Eastside Athletic Grounds",
  "Summit Park Arena",
  "Lions Community Field",
];

const TIMES = [
  "1:00 PM",
  "2:30 PM",
  "4:00 PM",
  "5:30 PM",
  "7:00 PM",
  "7:30 PM",
];

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const createSeededRandom = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

const pick = <T,>(items: T[], random: () => number): T =>
  items[Math.floor(random() * items.length)];

const start = new Date("2026-03-22T00:00:00");
const end = new Date("2026-10-24T00:00:00");
const daysRange = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
const random = createSeededRandom(20260322);

const createMatch = (index: number): ScheduleMatch => {
  const offset = Math.floor(random() * (daysRange + 1));
  const date = new Date(start);
  date.setDate(start.getDate() + offset);

  const venueType: VenueType = random() > 0.5 ? "home" : "away";
  const opponent = pick(TEAM_NAMES, random);
  const time = pick(TIMES, random);
  const location =
    venueType === "home" ? "AC Boise Stadium" : pick(LOCATIONS.filter((loc) => loc !== "AC Boise Stadium"), random);

  return {
    id: `match-${index + 1}`,
    date: formatDate(date),
    opponent,
    venueType,
    time,
    location,
  };
};

export const seedSchedule: ScheduleMatch[] = Array.from(
  { length: 22 },
  (_, index) => createMatch(index)
).sort((a, b) => a.date.localeCompare(b.date));

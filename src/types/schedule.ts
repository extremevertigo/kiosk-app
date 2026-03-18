export type VenueType = "home" | "away";

export type ScheduleMatch = {
  id: string;
  date: string;
  opponent: string;
  venueType: VenueType;
  time: string;
  location: string;
};

import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { motion } from "motion/react";
import { useAuthStore } from "../store/authStore";
import { useScheduleStore } from "../store/scheduleStore";
import type { VenueType } from "../types/schedule";

const dayFormatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const dateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

const formatDateLabel = (value: string) => {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return `${dayFormatter.format(date)}, ${dateFormatter.format(date)}`;
};

export const SchedulePage = () => {
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const matches = useScheduleStore((s) => s.matches);
  const addMatch = useScheduleStore((s) => s.addMatch);
  const removeMatch = useScheduleStore((s) => s.removeMatch);
  const updateMatch = useScheduleStore((s) => s.updateMatch);
  const [tilt, setTilt] = useState(0);
  const reducedMotion = document.documentElement.getAttribute("data-a11y-motion") === "reduced";
  const lastScrollYRef = useRef(0);
  const settleTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    },
    []
  );

  useEffect(() => {
    if (reducedMotion) return;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (Math.abs(delta) < 2) return;

      setTilt(delta > 0 ? -5 : 5);
      lastScrollYRef.current = currentY;

      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }

      settleTimerRef.current = window.setTimeout(() => {
        setTilt(0);
      }, 140);
    };

    lastScrollYRef.current = window.scrollY;
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reducedMotion]);

  return (
    <Page>
      <TopRow>
        <h1>Team Schedule</h1>
        {isAdmin && (
          <AddButton type="button" onClick={addMatch}>
            Add Match
          </AddButton>
        )}
      </TopRow>

      <SubTitle>March 22 - October 24</SubTitle>

      <Grid aria-label="Team schedule">
        {matches.map((match, index) => {
          const isHome = match.venueType === "home";
          return (
            <Card
              key={match.id}
              initial={reducedMotion ? false : { x: 180, opacity: 0 }}
              animate={{ x: 0, opacity: 1, rotate: reducedMotion ? 0 : tilt }}
              transition={reducedMotion
                ? { duration: 0 }
                : {
                    x: {
                      duration: 0.3,
                      ease: "easeOut",
                      delay: index * 0.08,
                    },
                    opacity: {
                      duration: 0.3,
                      ease: "easeOut",
                      delay: index * 0.08,
                    },
                    rotate: {
                      duration: 0.16,
                      ease: "easeOut",
                      delay: Math.min(index * 0.012, 0.1),
                    },
                  }}
            >
              <DateLabel>{formatDateLabel(match.date)}</DateLabel>
              <MatchLine>
                {isHome ? `AC Boise vs ${match.opponent}` : `${match.opponent} vs AC Boise`}
              </MatchLine>
              <Meta>{match.time}</Meta>
              <Meta>{match.location}</Meta>

              {isAdmin && (
                <Editor>
                  <FieldLabel htmlFor={`date-${match.id}`}>Date</FieldLabel>
                  <FieldInput
                    id={`date-${match.id}`}
                    type="date"
                    value={match.date}
                    onChange={(e) => updateMatch(match.id, { date: e.target.value })}
                  />

                  <FieldLabel htmlFor={`opponent-${match.id}`}>Opponent</FieldLabel>
                  <FieldInput
                    id={`opponent-${match.id}`}
                    value={match.opponent}
                    onChange={(e) => updateMatch(match.id, { opponent: e.target.value })}
                  />

                  <FieldLabel htmlFor={`venue-${match.id}`}>Home/Away</FieldLabel>
                  <FieldSelect
                    id={`venue-${match.id}`}
                    value={match.venueType}
                    onChange={(e) =>
                      updateMatch(match.id, { venueType: e.target.value as VenueType })
                    }
                  >
                    <option value="home">Home</option>
                    <option value="away">Away</option>
                  </FieldSelect>

                  <FieldLabel htmlFor={`time-${match.id}`}>Time</FieldLabel>
                  <FieldInput
                    id={`time-${match.id}`}
                    value={match.time}
                    onChange={(e) => updateMatch(match.id, { time: e.target.value })}
                  />

                  <FieldLabel htmlFor={`location-${match.id}`}>Location</FieldLabel>
                  <FieldInput
                    id={`location-${match.id}`}
                    value={match.location}
                    onChange={(e) => updateMatch(match.id, { location: e.target.value })}
                  />

                  <RemoveButton
                    type="button"
                    aria-label={`Remove ${formatDateLabel(match.date)} game`}
                    onClick={() => removeMatch(match.id)}
                  >
                    Remove Game Day
                  </RemoveButton>
                </Editor>
              )}
            </Card>
          );
        })}
      </Grid>
    </Page>
  );
};

const Page = styled.main`
  padding: 1.25rem;
  max-width: 1200px;
  margin: 0 auto;
  overflow: hidden;
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
`;

const AddButton = styled.button`
  border: 1px solid rgba(17, 24, 39, 0.2);
  background: #d5d1d1;
  color: #111827;
  border-radius: 10px;
  padding: 0.65rem 0.85rem;
  font-weight: 700;
  cursor: pointer;
`;

const SubTitle = styled.p`
  margin-top: -0.2rem;
  color: ${({ theme }) => theme.colors.muted};
`;

const Grid = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 1rem;
`;

const Card = styled(motion.article)`
  border: 1px solid rgba(17, 24, 39, 0.2);
  border-radius: 18px;
  background: #d5d1d1;
  color: #111827;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.25);
  padding: 0.9rem;
  will-change: transform, opacity;
`;

const DateLabel = styled.p`
  margin: 0;
  font-size: 0.98rem;
  font-weight: 700;
`;

const MatchLine = styled.h2`
  margin: 0.35rem 0;
  font-size: 1.15rem;
`;

const Meta = styled.p`
  margin: 0.15rem 0;
`;

const Editor = styled.div`
  border-top: 1px solid rgba(17, 24, 39, 0.22);
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  display: grid;
  gap: 0.35rem;
`;

const FieldLabel = styled.label`
  font-size: 0.82rem;
  font-weight: 600;
`;

const FieldInput = styled.input`
  border: 1px solid #8f8b8b;
  border-radius: 8px;
  padding: 0.5rem 0.55rem;
  background: #efeded;
  color: #111827;
`;

const FieldSelect = styled.select`
  border: 1px solid #8f8b8b;
  border-radius: 8px;
  padding: 0.5rem 0.55rem;
  background: #efeded;
  color: #111827;
`;

const RemoveButton = styled.button`
  margin-top: 0.55rem;
  border: 1px solid rgba(127, 29, 29, 0.42);
  border-radius: 8px;
  padding: 0.55rem 0.65rem;
  background: #f3dddd;
  color: #7f1d1d;
  font-weight: 700;
  cursor: pointer;
`;

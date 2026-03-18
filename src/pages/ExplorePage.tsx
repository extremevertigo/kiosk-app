import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { motion } from "motion/react";
import { EditableText } from "../components/EditableText";

const Page = styled.main`
  min-height: calc(100dvh - 90px);
  padding: 1.5rem;
  display: grid;
  place-items: center;
  overflow: hidden;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 2.5rem 3rem;
  }
`;

const Grid = styled.section`
  width: min(960px, 100%);
  display: grid;
  gap: 1rem;
  grid-template-columns: 1fr;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr 1fr;
  }
`;

const CardButton = styled(motion.button)`
  width: 100%;
  min-height: 180px;
  border-radius: 28px;
  border: 1px solid rgba(17, 24, 39, 0.2);
  background: #d5d1d1;
  color: #111827;
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.38);
  font-size: clamp(1.3rem, 2.2vw, 1.9rem);
  font-weight: 700;
  letter-spacing: 0.01em;
  backdrop-filter: blur(5px);
  display: grid;
  place-items: center;
  cursor: pointer;
  will-change: transform, opacity;
`;

export const ExplorePage = () => {
  const navigate = useNavigate();
  const [leavingRoute, setLeavingRoute] = useState<string | null>(null);
  const [leavingBack, setLeavingBack] = useState(false);
  const leaveTimerRef = useRef<number | null>(null);
  const reducedMotion = document.documentElement.getAttribute("data-a11y-motion") === "reduced";

  useEffect(
    () => () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
    },
    []
  );

  useEffect(() => {
    if (reducedMotion) return;
    const onBackIntent = () => {
      setLeavingBack(true);
    };
    window.addEventListener("kiosk:explore-back", onBackIntent);
    return () => window.removeEventListener("kiosk:explore-back", onBackIntent);
  }, [reducedMotion]);

  const isLeaving = leavingBack || Boolean(leavingRoute);

  const navigateIfNotEditing = (route: string) => {
    if (leavingRoute) return;
    if (document.documentElement.hasAttribute("data-inline-text-editing")) {
      return;
    }
    if (reducedMotion) {
      navigate(route);
      return;
    }
    setLeavingRoute(route);
    leaveTimerRef.current = window.setTimeout(() => {
      navigate(route);
    }, 320);
  };

  return (
    <Page>
      <Grid aria-label="Explore options">
        <CardButton
          type="button"
          aria-label="Go to team roster page"
          onClick={() => navigateIfNotEditing("/roster")}
          initial={reducedMotion ? false : { x: -220, opacity: 0 }}
          animate={reducedMotion ? { x: 0, opacity: 1 } : isLeaving ? { x: -220, opacity: 0 } : { x: 0, opacity: 1 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.32, ease: "easeInOut" }}
        >
          <EditableText id="explore.teamRoster" as="span" />
        </CardButton>
        <CardButton
          type="button"
          aria-label="Go to team schedule page"
          onClick={() => navigateIfNotEditing("/schedule")}
          initial={reducedMotion ? false : { x: 220, opacity: 0 }}
          animate={reducedMotion ? { x: 0, opacity: 1 } : isLeaving ? { x: 220, opacity: 0 } : { x: 0, opacity: 1 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.32, ease: "easeInOut" }}
        >
          <EditableText id="explore.schedule" as="span" />
        </CardButton>
      </Grid>
    </Page>
  );
};

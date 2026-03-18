import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { motion } from "motion/react";
import { EditableText } from "../components/EditableText";

const Page = styled.main`
  position: relative;
  min-height: calc(100dvh - 90px);
  padding: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  overflow: hidden;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 2.5rem 3rem;
  }
`;

const SearchButton = styled(motion.button)`
  position: absolute;
  top: 1.1rem;
  right: 1.5rem;
  width: 62px;
  height: 62px;
  display: grid;
  place-items: center;
  border-radius: 16px;
  border: 1px solid rgba(17, 24, 39, 0.2);
  background: #d5d1d1;
  color: #111827;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.32);
  font-size: 3rem;
  line-height: 1;
  backdrop-filter: blur(5px);
  cursor: pointer;
  will-change: transform, opacity;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    top: 1.4rem;
    right: 3rem;
  }
`;

const ExploreButton = styled(motion.button)`
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  width: min(440px, 100%);
  padding: 1.2rem 1.45rem;
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: #d5d1d1;
  color: #111827;
  box-shadow: 0 18px 32px rgba(0, 0, 0, 0.38);
  font-size: clamp(1.3rem, 2.8vw, 2rem);
  font-weight: 700;
  letter-spacing: 0.02em;
  backdrop-filter: blur(4px);
  cursor: pointer;
  will-change: transform, opacity;
`;

const Arrow = styled.span`
  font-size: 1.55em;
  line-height: 1;
`;

export const HomePage = () => {
  const navigate = useNavigate();
  const [leavingRoute, setLeavingRoute] = useState<string | null>(null);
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

  const goToRoute = (route: string) => {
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
      <SearchButton
        type="button"
        aria-label="Search the app"
        onClick={() => goToRoute("/search")}
        initial={reducedMotion ? false : { x: 140, opacity: 0 }}
        animate={reducedMotion ? { x: 0, opacity: 1 } : leavingRoute ? { x: 140, opacity: 0 } : { x: 0, opacity: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.32, ease: "easeInOut" }}
      >
        <span aria-hidden="true">⌕</span>
      </SearchButton>
      <ExploreButton
        type="button"
        aria-label="Explore kiosk options"
        onClick={() => goToRoute("/explore")}
        initial={reducedMotion ? false : { x: -180, opacity: 0 }}
        animate={reducedMotion ? { x: 0, opacity: 1 } : leavingRoute ? { x: -180, opacity: 0 } : { x: 0, opacity: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.32, ease: "easeInOut" }}
      >
        <EditableText id="home.exploreButton" as="span" />
        <Arrow aria-hidden="true">&gt;</Arrow>
      </ExploreButton>
    </Page>
  );
};

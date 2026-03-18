import { useEffect, useState } from "react";
import { HashRouter, Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import styled, { ThemeProvider } from "styled-components";
import { theme } from "../styles/theme";
import { GlobalStyles } from "../styles/GlobalStyles";
import { HomePage } from "../pages/HomePage";
import { DetailPage } from "../pages/DetailPage";
import { SearchResultsPage } from "../pages/SearchResultsPage";
import { AdminLoginPage } from "../pages/AdminLoginPage";
import { ExplorePage } from "../pages/ExplorePage";
import { TeamRosterPage } from "../pages/TeamRosterPage";
import { SchedulePage } from "../pages/SchedulePage";
import { useContentStore } from "../store/contentStore";
import { useAuthStore } from "../store/authStore";
import { useRosterStore } from "../store/rosterStore";
import { useScheduleStore } from "../store/scheduleStore";
import { DesktopBackground } from "../components/background/DesktopBackground";
import { EditableText } from "../components/EditableText";
import { toAssetUrl } from "../utils/assetUrl";

export default function App() {
  const load = useContentStore((s) => s.load);
  const loadRoster = useRosterStore((s) => s.load);
  const loadSchedule = useScheduleStore((s) => s.load);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    load();
    loadRoster();
    loadSchedule();
  }, [load, loadRoster, loadSchedule]);

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <HashRouter>
        <AppShell isAdmin={isAdmin} logout={logout} />
      </HashRouter>
    </ThemeProvider>
  );
}

type AppShellProps = {
  isAdmin: boolean;
  logout: () => void;
};

const FONT_SCALE_MIN = 90;
const FONT_SCALE_MAX = 130;
const FONT_SCALE_STEP = 5;
const FONT_SCALE_DEFAULT = 100;

const AppShell = ({ isAdmin, logout }: AppShellProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const showBackButton = location.pathname !== "/";
  const [isA11yOpen, setIsA11yOpen] = useState(false);
  const [fontScale, setFontScale] = useState(() => {
    const raw = Number(localStorage.getItem("a11y:fontScale"));
    if (Number.isNaN(raw)) return FONT_SCALE_DEFAULT;
    return Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, raw));
  });
  const [reducedMotion, setReducedMotion] = useState(() => localStorage.getItem("a11y:motion") === "reduced");
  const [adjustedColors, setAdjustedColors] = useState(() => localStorage.getItem("a11y:colors") === "adjusted");
  const showThreeScene = location.pathname === "/" && !reducedMotion;

  useEffect(() => {
    const root = document.documentElement;

    root.style.setProperty("--a11y-font-scale", `${fontScale}%`);

    if (reducedMotion) root.setAttribute("data-a11y-motion", "reduced");
    else root.removeAttribute("data-a11y-motion");

    if (adjustedColors) root.setAttribute("data-a11y-colors", "adjusted");
    else root.removeAttribute("data-a11y-colors");

    localStorage.setItem("a11y:fontScale", String(fontScale));
    localStorage.setItem("a11y:motion", reducedMotion ? "reduced" : "default");
    localStorage.setItem("a11y:colors", adjustedColors ? "adjusted" : "default");
  }, [fontScale, reducedMotion, adjustedColors]);

  const navigateIfNotEditing = (route: string) => {
    if (document.documentElement.hasAttribute("data-inline-text-editing")) {
      return;
    }
    navigate(route);
  };

  const goBack = () => {
    if (document.documentElement.hasAttribute("data-inline-text-editing")) {
      return;
    }

    if (location.pathname === "/explore") {
      if (!reducedMotion) {
        window.dispatchEvent(new Event("kiosk:explore-back"));
      }
      const waitMs = reducedMotion ? 0 : 320;
      window.setTimeout(() => {
        if (window.history.length > 1) {
          navigate(-1);
          return;
        }
        navigate("/");
      }, waitMs);
      return;
    }

    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/");
  };

  return (
    <Shell>
      <DesktopBackground showThreeScene={showThreeScene} />
      <ContentLayer $hasBackButton={showBackButton}>
        <FloatingHomeButton to="/" aria-label="Go to home page">
          <HomeLogoPicture>
            <source
              media="(max-width: 1023px)"
              srcSet={toAssetUrl("/assets/images/home-logo-button-mobile.png")}
            />
            <HomeLogo
              src={toAssetUrl("/assets/images/home-logo-button.png")}
              alt=""
              aria-hidden="true"
            />
          </HomeLogoPicture>
        </FloatingHomeButton>
        {showBackButton && (
          <BackButton
            type="button"
            aria-label="Go back to previous page"
            onClick={goBack}
          >
            <span aria-hidden="true">&lt;</span>
          </BackButton>
        )}
        <AdminShortcut
          type="button"
          aria-label="Go to admin login page"
          onClick={() => navigateIfNotEditing("/admin")}
        >
          <EditableText id="app.adminShortcut" as="span" />
        </AdminShortcut>

        <Header>
          <Nav aria-label="Primary">
            <BrandTitle>
              <EditableText id="app.brandTitle" as="span" />
            </BrandTitle>
          </Nav>

          <Right>
            {isAdmin && (
              <AdminPill>
                <EditableText id="app.adminEnabledPill" as="span" />
              </AdminPill>
            )}
            {isAdmin && (
              <LogoutButton onClick={logout}>
                <EditableText id="app.logoutButton" as="span" />
              </LogoutButton>
            )}
          </Right>
        </Header>

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/roster" element={<TeamRosterPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/detail" element={<DetailPage />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/admin" element={<AdminLoginPage />} />
        </Routes>
      </ContentLayer>

      <AccessibilityButton
        type="button"
        aria-label="Open accessibility options"
        aria-expanded={isA11yOpen}
        aria-controls="accessibility-panel"
        onClick={() => setIsA11yOpen((prev) => !prev)}
      >
        <AccessibilityIcon
          src={toAssetUrl("/assets/images/accessibility-button.png")}
          alt=""
          aria-hidden="true"
        />
      </AccessibilityButton>

      {isA11yOpen && (
        <AccessibilityPanel
          id="accessibility-panel"
          role="dialog"
          aria-label="Accessibility options"
        >
          <PanelHeader>
            <PanelTitle>
              <EditableText id="app.a11y.title" as="span" />
            </PanelTitle>
            <ClosePanelButton
              type="button"
              aria-label="Close accessibility options"
              onClick={() => setIsA11yOpen(false)}
            >
              X
            </ClosePanelButton>
          </PanelHeader>

          <FontControlRow>
            <OptionLabel>
              <EditableText id="app.a11y.fontSizeLabel" as="span" />
            </OptionLabel>
            <FontControlButtons>
              <FontStepButton
                type="button"
                aria-label="Decrease font size"
                onClick={() =>
                  setFontScale((prev) => Math.max(FONT_SCALE_MIN, prev - FONT_SCALE_STEP))
                }
              >
                -
              </FontStepButton>
              <FontValue aria-live="polite">{fontScale}%</FontValue>
              <FontStepButton
                type="button"
                aria-label="Increase font size"
                onClick={() =>
                  setFontScale((prev) => Math.min(FONT_SCALE_MAX, prev + FONT_SCALE_STEP))
                }
              >
                +
              </FontStepButton>
            </FontControlButtons>
          </FontControlRow>

          <OptionButton
            type="button"
            aria-pressed={reducedMotion}
            onClick={() => setReducedMotion((prev) => !prev)}
          >
            <EditableText id="app.a11y.reduceMotion" as="span" />
          </OptionButton>

          <OptionButton
            type="button"
            aria-pressed={adjustedColors}
            onClick={() => setAdjustedColors((prev) => !prev)}
          >
            <EditableText id="app.a11y.adjustColors" as="span" />
          </OptionButton>
        </AccessibilityPanel>
      )}

      {adjustedColors && <ColorInvertOverlay aria-hidden="true" />}
    </Shell>
  );
};

const Shell = styled.div`
  position: relative;
  min-height: 100dvh;
`;

const ContentLayer = styled.div<{ $hasBackButton: boolean }>`
  position: relative;
  z-index: 1;
  padding-top: 92px;
  padding-left: ${({ $hasBackButton }) => ($hasBackButton ? "5.75rem" : "0")};
  padding-right: 0.75rem;

  @media (max-width: 1023px) {
    padding-top: 170px;
    padding-left: ${({ $hasBackButton }) => ($hasBackButton ? "4.9rem" : "0")};
    padding-right: 0.6rem;
  }

  @media (max-width: 1023px) and (orientation: portrait) {
    padding-left: 0;
    padding-right: 0;
  }

  @media (max-width: 1023px) and (orientation: landscape) {
    padding-top: 130px;
    padding-left: 0;
    padding-right: 0;
  }
`;

const ColorInvertOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 5000;
  pointer-events: none;
  background: #ffffff;
  mix-blend-mode: difference;
`;

const FloatingHomeButton = styled(Link)`
  position: fixed;
  top: 0px;
  left: 0px;
  transform: none;
  z-index: 1000;
  display: block;
  width: 150px;
  aspect-ratio: 164 / 117;
  height: auto;
  line-height: 0;

  @media (max-width: 1023px) {
    top: max(0px, env(safe-area-inset-top));
    left: 50%;
    transform: translateX(-50%);
    width: 122px;
    aspect-ratio: 149 / 124;
  }

  @media (max-width: 1023px) and (orientation: landscape) {
    width: 94px;
  }
`;

const AdminShortcut = styled.button`
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 1000;
  border: 1px solid rgba(17, 24, 39, 0.2);
  border-radius: 12px;
  background: #d5d1d1;
  color: #111827;
  padding: 0.7rem 1rem;
  font-weight: 700;
  box-shadow: 0 10px 22px rgba(0, 0, 0, 0.28);
  cursor: pointer;
`;

const HomeLogoPicture = styled.picture`
  display: block;
  width: 100%;
  height: 100%;
`;

const HomeLogo = styled.img`
  width: 100%;
  height: 100%;
  object-fit: fill;
`;

const BackButton = styled.button`
  position: fixed;
  top: 116px;
  left: 1.5rem;
  width: 62px;
  height: 62px;
  z-index: 1100;
  display: grid;
  place-items: center;
  border-radius: 16px;
  border: 1px solid rgba(17, 24, 39, 0.2);
  background: #d5d1d1;
  color: #111827;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.32);
  font-size: 3rem;
  line-height: 1;
  cursor: pointer;

  @media (max-width: 1023px) {
    top: max(8px, calc(env(safe-area-inset-top) + 4px));
    left: 0.75rem;
  }

  @media (min-width: 1024px) {
    top: 120px;
    left: 3rem;
  }
`;

const Header = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 900;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: rgba(17, 24, 39, 0.72);
  backdrop-filter: blur(5px);

  @media (max-width: 1023px) {
    flex-direction: column;
    gap: 0.35rem;
    padding-top: calc(0.5rem + 92px);
    padding-bottom: 0.65rem;
  }

  @media (max-width: 1023px) and (orientation: landscape) {
    padding-top: calc(0.35rem + 66px);
    padding-bottom: 0.4rem;
  }
`;

const Nav = styled.nav`
  display: flex;
  gap: 1rem;
  align-items: center;

  @media (max-width: 1023px) {
    justify-content: center;
    width: 100%;
  }
`;

const BrandTitle = styled.h1`
  margin: 0;
  font-family: "Pirata One", serif;
  font-size: 56px;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1;

  @media (max-width: 1023px) {
    margin-top: 0.3rem;
    font-size: clamp(1.8rem, 6vw, 2.25rem);
    text-align: center;
  }

  @media (max-width: 1023px) and (orientation: landscape) {
    margin-top: 0.35rem;
    font-size: clamp(1.35rem, 3.4vw, 1.9rem);
  }
`;

const Right = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const AdminPill = styled.div`
  padding: 0.4rem 0.75rem;
  border-radius: 999px;
  background: rgba(34, 197, 94, 0.15);
  color: ${({ theme }) => theme.colors.success};
  font-size: 0.875rem;
  font-weight: 700;
`;

const LogoutButton = styled.button`
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  border-radius: ${({ theme }) => theme.radius.md};
  padding: 0.65rem 0.9rem;
  cursor: pointer;
`;

const AccessibilityButton = styled.button`
  position: fixed;
  right: 1.4rem;
  bottom: 1.4rem;
  z-index: 1200;
  display: grid;
  place-items: center;
  min-width: 64px;
  min-height: 64px;
  padding: 0;
  border-radius: 16px;
  border: 1px solid rgba(17, 24, 39, 0.2);
  background: #d5d1d1;
  color: #111827;
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.3);
  cursor: pointer;
`;

const AccessibilityIcon = styled.img`
  width: 2.75rem;
  height: 2.75rem;
  object-fit: contain;
`;

const AccessibilityPanel = styled.div`
  position: fixed;
  right: 1.4rem;
  bottom: 6.3rem;
  z-index: 1201;
  width: min(300px, calc(100vw - 2.8rem));
  border-radius: 16px;
  border: 1px solid #b9b5b5;
  background: #d5d1d1;
  color: #111827;
  padding: 0.9rem;
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(6px);

  @media (max-width: 1023px) and (orientation: portrait) {
    inset: 0;
    width: 100vw;
    height: 100dvh;
    border-radius: 0;
    border: 0;
    padding: calc(env(safe-area-inset-top) + 1rem) 1.1rem calc(env(safe-area-inset-bottom) + 1.1rem);
    box-shadow: none;
    overflow-y: auto;
  }
`;

const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.7rem;
`;

const PanelTitle = styled.h2`
  margin: 0;
  font-size: 1.05rem;

  @media (max-width: 1023px) and (orientation: portrait) {
    font-size: 1.35rem;
  }
`;

const ClosePanelButton = styled.button`
  border: 1px solid #a7a3a3;
  background: #c8c4c4;
  color: inherit;
  border-radius: 8px;
  width: 34px;
  height: 34px;
  font-size: 0.95rem;
  cursor: pointer;

  @media (max-width: 1023px) and (orientation: portrait) {
    width: 44px;
    height: 44px;
    font-size: 1.1rem;
  }
`;

const OptionButton = styled.button`
  width: 100%;
  text-align: left;
  margin-top: 0.55rem;
  padding: 0.8rem 0.85rem;
  border-radius: 10px;
  border: 1px solid #a7a3a3;
  background: #c8c4c4;
  color: inherit;
  cursor: pointer;

  @media (max-width: 1023px) and (orientation: portrait) {
    margin-top: 0.8rem;
    padding: 1.05rem 1rem;
    border-radius: 14px;
    font-size: 1.08rem;
  }

  &[aria-pressed="true"] {
    border-color: #8e8a8a;
    background: #b4b0b0;
  }
`;

const FontControlRow = styled.div`
  margin-top: 0.55rem;
  padding: 0.75rem 0.85rem;
  border-radius: 10px;
  border: 1px solid #a7a3a3;
  background: #c8c4c4;

  @media (max-width: 1023px) and (orientation: portrait) {
    margin-top: 0.8rem;
    padding: 1rem;
    border-radius: 14px;
  }
`;

const OptionLabel = styled.div`
  margin: 0;
  font-weight: 600;

  @media (max-width: 1023px) and (orientation: portrait) {
    font-size: 1.06rem;
  }
`;

const FontControlButtons = styled.div`
  margin-top: 0.55rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.55rem;

  @media (max-width: 1023px) and (orientation: portrait) {
    margin-top: 0.8rem;
    gap: 0.75rem;
  }
`;

const FontStepButton = styled.button`
  width: 40px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid #8e8a8a;
  background: #b4b0b0;
  color: #111827;
  font-size: 1.3rem;
  line-height: 1;
  cursor: pointer;

  @media (max-width: 1023px) and (orientation: portrait) {
    width: 52px;
    height: 46px;
    font-size: 1.6rem;
  }
`;

const FontValue = styled.output`
  min-width: 72px;
  text-align: center;
  font-weight: 700;
  color: #111827;

  @media (max-width: 1023px) and (orientation: portrait) {
    min-width: 90px;
    font-size: 1.12rem;
  }
`;

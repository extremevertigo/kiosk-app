import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { motion } from "motion/react";
import { useAuthStore } from "../store/authStore";
import { useRosterStore } from "../store/rosterStore";
import type { PlayerCategory } from "../types/roster";
import { toAssetUrl } from "../utils/assetUrl";

const categories: Array<{ key: PlayerCategory; label: string }> = [
  { key: "defense", label: "Defense" },
  { key: "midfielders", label: "Midfielders" },
  { key: "forwards", label: "Forwards" },
  { key: "goalies", label: "Goalies" },
];

export const TeamRosterPage = () => {
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const players = useRosterStore((s) => s.players);
  const addPlayer = useRosterStore((s) => s.addPlayer);
  const removePlayer = useRosterStore((s) => s.removePlayer);
  const updatePlayer = useRosterStore((s) => s.updatePlayer);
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
        <h1>Team Roster</h1>
        {isAdmin && (
          <AddButton type="button" onClick={addPlayer}>
            Add Player
          </AddButton>
        )}
      </TopRow>

      {categories.map((category) => {
        const groupPlayers = players.filter((player) => player.category === category.key);
        return (
          <Section key={category.key} aria-label={category.label}>
            <SectionTitle>{category.label}</SectionTitle>
            <Grid>
              {groupPlayers.length === 0 ? (
                <EmptyState>No players added yet.</EmptyState>
              ) : (
                groupPlayers.map((player, index) => (
                  <Card
                    key={player.id}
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
                            delay: index * 0.025,
                          },
                        }}
                  >
                    <PlayerImage
                      src={toAssetUrl(player.image || "/assets/images/Layer 2.png")}
                      alt={player.name ? `${player.name} profile` : "Player profile"}
                    />
                    <CardBody>
                      <PlayerNumber>#{player.number}</PlayerNumber>
                      <PlayerName>{player.name}</PlayerName>
                    </CardBody>

                    {isAdmin && (
                      <Editor>
                        <FieldLabel htmlFor={`name-${player.id}`}>Name</FieldLabel>
                        <FieldInput
                          id={`name-${player.id}`}
                          value={player.name}
                          onChange={(e) => updatePlayer(player.id, { name: e.target.value })}
                        />

                        <FieldLabel htmlFor={`number-${player.id}`}>Number</FieldLabel>
                        <FieldInput
                          id={`number-${player.id}`}
                          value={player.number}
                          onChange={(e) => updatePlayer(player.id, { number: e.target.value })}
                        />

                        <FieldLabel htmlFor={`image-${player.id}`}>Image URL</FieldLabel>
                        <FieldInput
                          id={`image-${player.id}`}
                          value={player.image}
                          onChange={(e) => updatePlayer(player.id, { image: e.target.value })}
                        />

                        <FieldLabel htmlFor={`category-${player.id}`}>Category</FieldLabel>
                        <FieldSelect
                          id={`category-${player.id}`}
                          value={player.category}
                          onChange={(e) =>
                            updatePlayer(player.id, {
                              category: e.target.value as PlayerCategory,
                            })
                          }
                        >
                          {categories.map((option) => (
                            <option key={option.key} value={option.key}>
                              {option.label}
                            </option>
                          ))}
                        </FieldSelect>

                        <RemoveButton
                          type="button"
                          aria-label={`Remove ${player.name || "player"}`}
                          onClick={() => removePlayer(player.id)}
                        >
                          Remove Player
                        </RemoveButton>
                      </Editor>
                    )}
                  </Card>
                ))
              )}
            </Grid>
          </Section>
        );
      })}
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

const Section = styled.section`
  margin-top: 1.5rem;
`;

const SectionTitle = styled.h2`
  margin: 0 0 0.8rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1rem;
`;

const EmptyState = styled.p`
  color: ${({ theme }) => theme.colors.muted};
`;

const Card = styled(motion.article)`
  border: 1px solid rgba(17, 24, 39, 0.2);
  border-radius: 18px;
  overflow: hidden;
  background: #d5d1d1;
  color: #111827;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.25);
  will-change: transform, opacity;
`;

const PlayerImage = styled.img`
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  background: #b8b4b4;
`;

const CardBody = styled.div`
  padding: 0.8rem 0.9rem 0.6rem;
`;

const PlayerNumber = styled.p`
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
`;

const PlayerName = styled.h3`
  margin: 0.2rem 0 0;
  font-size: 1.1rem;
`;

const Editor = styled.div`
  border-top: 1px solid rgba(17, 24, 39, 0.22);
  padding: 0.75rem 0.9rem 0.9rem;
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

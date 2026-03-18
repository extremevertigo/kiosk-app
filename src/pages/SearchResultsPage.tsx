import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import MiniSearch from "minisearch";
import styled from "styled-components";
import { motion } from "motion/react";
import { SearchBar } from "../components/SearchBar";
import { EditableText } from "../components/EditableText";
import { useContentStore } from "../store/contentStore";
import { useRosterStore } from "../store/rosterStore";
import { useScheduleStore } from "../store/scheduleStore";

const Page = styled.main`
  padding: 1.25rem;
  max-width: 900px;
  margin: 0 auto;
`;

const SearchWrap = styled.div`
  margin: 0.8rem 0 1rem;
`;

const Content = styled(motion.div)`
  will-change: transform, opacity;
`;

const QueryLabelRow = styled.div`
  margin: 1em 0;
`;

const ResultCard = styled(Link)`
  display: block;
  margin-bottom: 1rem;
  padding: 1rem;
  border: 1px solid rgba(17, 24, 39, 0.2);
  border-radius: 14px;
  background: #d5d1d1;
  color: #111827;
`;

type SearchDoc = {
  id: string;
  title: string;
  body: string;
  section: string;
  route: string;
};

const dayFormatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const dateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

const formatDateLabel = (value: string) => {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return `${dayFormatter.format(date)}, ${dateFormatter.format(date)}`;
};

export const SearchResultsPage = () => {
  const reducedMotion = document.documentElement.getAttribute("data-a11y-motion") === "reduced";
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const content = useContentStore((s) => s.content);
  const players = useRosterStore((s) => s.players);
  const matches = useScheduleStore((s) => s.matches);

  const onQueryChange = (value: string) => {
    if (value.trim()) {
      setParams({ q: value }, { replace: true });
      return;
    }
    setParams({}, { replace: true });
  };

  const docs: SearchDoc[] = useMemo(
    () => {
      const baseDocs: SearchDoc[] = [
        {
          id: "page-home",
          title: "Home",
          body: [
            content["home.title"] ?? "",
            content["home.subtitle"] ?? "",
            "Explore Search Accessibility",
          ].join(" "),
          section: "Page",
          route: "/",
        },
        {
          id: "page-explore",
          title: "Explore",
          body: "Team roster and schedule sections",
          section: "Page",
          route: "/explore",
        },
        {
          id: "page-roster",
          title: "Team Roster",
          body: "Defense Midfielders Forwards Goalies player cards",
          section: "Page",
          route: "/roster",
        },
        {
          id: "page-schedule",
          title: "Schedule",
          body: "Team schedule from March 22 to October 24 with opponents and locations",
          section: "Page",
          route: "/schedule",
        },
        {
          id: "page-detail",
          title: content["detail.title"] || "Detail",
          body: content["detail.body"] || "",
          section: "Page",
          route: "/detail",
        },
        {
          id: "page-admin",
          title: "Admin Login",
          body: "Log in for editable kiosk content and admin controls",
          section: "Page",
          route: "/admin",
        },
      ];

      const rosterDocs: SearchDoc[] = players.map((player) => ({
        id: `roster-${player.id}`,
        title: `${player.name} #${player.number}`,
        body: `${player.category} AC Boise roster`,
        section: "Team Roster",
        route: "/roster",
      }));

      const scheduleDocs: SearchDoc[] = matches.map((match) => ({
        id: `schedule-${match.id}`,
        title:
          match.venueType === "home"
            ? `AC Boise vs ${match.opponent}`
            : `${match.opponent} vs AC Boise`,
        body: `${formatDateLabel(match.date)} ${match.time} ${match.location} ${match.venueType}`,
        section: "Schedule",
        route: "/schedule",
      }));

      return [...baseDocs, ...rosterDocs, ...scheduleDocs];
    },
    [content, players, matches]
  );

  const results = useMemo(() => {
    if (!query.trim()) return [];

    const miniSearch = new MiniSearch<SearchDoc>({
      fields: ["title", "body"],
      storeFields: ["title", "body", "route", "section"],
    });

    miniSearch.addAll(docs);
    return miniSearch.search(query, { prefix: true });
  }, [docs, query]);

  return (
    <Page>
      <Content
        initial={reducedMotion ? false : { x: 180, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.34, ease: "easeOut" }}
      >
        <EditableText id="search.title" as="h1" />
        <SearchWrap>
          <SearchBar value={query} onChange={onQueryChange} />
        </SearchWrap>
        {query.trim() ? (
          <QueryLabelRow>
            <EditableText id="search.showingFor" as="span" /> {query}
          </QueryLabelRow>
        ) : (
          <EditableText id="search.instructions" as="p" />
        )}

        {query.trim() && results.length === 0 ? (
          <EditableText id="search.noResults" as="p" />
        ) : query.trim() ? (
          results.map((result) => (
            <ResultCard to={result.route} key={result.id}>
              <h2>{result.title}</h2>
              <p>{result.section}</p>
              <p>{result.body}</p>
            </ResultCard>
          ))
        ) : null}
      </Content>
    </Page>
  );
};

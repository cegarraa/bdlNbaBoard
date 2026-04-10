import { useEffect, useState } from "react";
import { getGamesForDate, todayISO } from "../api.js";

const ESPN_LOGO_CODES = {
  ATL: "atl",
  BOS: "bos",
  BKN: "bkn",
  CHA: "cha",
  CHI: "chi",
  CLE: "cle",
  DAL: "dal",
  DEN: "den",
  DET: "det",
  GSW: "gs",
  HOU: "hou",
  IND: "ind",
  LAC: "lac",
  LAL: "lal",
  MEM: "mem",
  MIA: "mia",
  MIL: "mil",
  MIN: "min",
  NOP: "no",
  NYK: "ny",
  OKC: "okc",
  ORL: "orl",
  PHI: "phi",
  PHX: "phx",
  POR: "por",
  SAC: "sac",
  SAS: "sa",
  TOR: "tor",
  UTA: "utah",
  WAS: "wsh",
};

function teamLogoUrl(team) {
  const logoCode = ESPN_LOGO_CODES[team?.abbreviation];
  return logoCode
    ? `https://a.espncdn.com/i/teamlogos/nba/500/${logoCode}.png`
    : "";
}

function TeamCell({ team, fallback }) {
  const logoUrl = teamLogoUrl(team);
  const name = team?.full_name || fallback;

  return (
    <div className="team-cell">
      {logoUrl ? (
        <img
          className="team-logo"
          src={logoUrl}
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
      ) : (
        <span className="team-logo-fallback" aria-hidden="true">
          {team?.abbreviation || "NBA"}
        </span>
      )}
      <div>
        <span className="team-name">{name}</span>
        {team?.abbreviation && (
          <span className="team-abbreviation">{team.abbreviation}</span>
        )}
      </div>
    </div>
  );
}

function gameTime(game) {
  if (game.status) {
    return game.status;
  }

  if (!game.datetime) {
    return "Time TBA";
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(game.datetime));
}

function score(game) {
  if (game.home_team_score || game.visitor_team_score) {
    return `${game.visitor_team_score} - ${game.home_team_score}`;
  }

  return "0 - 0";
}

function seasonRange(season) {
  const startYear = Number(season);

  if (!Number.isInteger(startYear)) {
    return "-";
  }

  return `${startYear}-${startYear + 1}`;
}

export default function TodaysGamesTable({ apiKey }) {
  const currentDay = todayISO();
  const [selectedDate, setSelectedDate] = useState(currentDay);
  const [dateInput, setDateInput] = useState(currentDay);
  const [games, setGames] = useState([]);
  const [status, setStatus] = useState("Add your API key to load today's games.");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!apiKey.trim()) {
      setGames([]);
      setStatus("Add your API key to load today's games.");
      return;
    }

    let isCurrent = true;
    setIsLoading(true);
    setStatus(`Loading games for ${selectedDate}...`);

    getGamesForDate(selectedDate, apiKey.trim())
      .then((payload) => {
        if (!isCurrent) {
          return;
        }

        setGames(payload.data || []);
        setStatus(
          payload.data?.length
            ? `${payload.data.length} game${payload.data.length === 1 ? "" : "s"} for ${selectedDate}.`
            : `No NBA games found for ${selectedDate}.`,
        );
      })
      .catch((error) => {
        if (isCurrent) {
          setGames([]);
          setStatus(error.message);
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [apiKey, selectedDate]);

  function handleDateSubmit(event) {
    event.preventDefault();

    if (!dateInput) {
      setStatus("Enter a date in YYYY-MM-DD format.");
      return;
    }

    setSelectedDate(dateInput);
  }

  return (
    <section className="panel" aria-labelledby="games-title">
      <div className="section-heading">
        <p className="eyebrow">{selectedDate === currentDay ? "Today" : "Schedule"}</p>
        <h2 id="games-title">NBA games for {selectedDate}</h2>
      </div>

      <form className="date-form" onSubmit={handleDateSubmit}>
        <label htmlFor="games-date">Game date</label>
        <div className="date-row">
          <input
            id="games-date"
            type="date"
            value={dateInput}
            onChange={(event) => setDateInput(event.target.value)}
            pattern="\d{4}-\d{2}-\d{2}"
          />
          <button type="submit" disabled={isLoading}>
            {isLoading ? "Loading" : "Load date"}
          </button>
        </div>
      </form>

      <p className="status" role="status">
        {isLoading ? "Loading games..." : status}
      </p>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Visitor</th>
              <th>Home</th>
              <th>Status</th>
              <th>Score</th>
              <th>Period</th>
              <th>Season</th>
            </tr>
          </thead>
          <tbody>
            {games.length > 0 ? (
              games.map((game) => (
                <tr key={game.id}>
                  <td>
                    <TeamCell team={game.visitor_team} fallback="Visitor TBA" />
                  </td>
                  <td>
                    <TeamCell team={game.home_team} fallback="Home TBA" />
                  </td>
                  <td>{gameTime(game)}</td>
                  <td>{score(game)}</td>
                  <td>{game.period_detail || game.period || "-"}</td>
                  <td>{seasonRange(game.season)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="empty-cell">
                  No games loaded.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

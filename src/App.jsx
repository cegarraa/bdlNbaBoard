import { useEffect, useState } from "react";
import TodaysGamesTable from "./components/TodaysGamesTable.jsx";

const API_KEY_STORAGE_KEY = "balldontlie-api-key";

export default function App() {
  const [apiKey, setApiKey] = useState(
    () => import.meta.env.VITE_BALLDONTLIE_API_KEY || "",
  );

  useEffect(() => {
    const storedKey = window.localStorage.getItem(API_KEY_STORAGE_KEY);
    if (!apiKey && storedKey) {
      setApiKey(storedKey);
    }
  }, [apiKey]);

  function handleApiKeyChange(event) {
    const nextKey = event.target.value;
    setApiKey(nextKey);
    window.localStorage.setItem(API_KEY_STORAGE_KEY, nextKey);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Balldontlie NBA</p>
          <h1>Daily board</h1>
        </div>
        <label className="api-key-field">
          API key
          <input
            type="password"
            value={apiKey}
            onChange={handleApiKeyChange}
            placeholder="Paste key"
            autoComplete="off"
          />
        </label>
      </header>

      <div className="content-grid">
        <TodaysGamesTable apiKey={apiKey} />
      </div>
    </main>
  );
}

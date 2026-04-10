const API_BASE_URL = "https://api.balldontlie.io";

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const localDate = new Date(now.getTime() - offset * 60 * 1000);
  return localDate.toISOString().slice(0, 10);
}

function appendParams(searchParams, params) {
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => searchParams.append(key, String(item)));
      return;
    }

    searchParams.set(key, String(value));
  });
}

export async function balldontlieFetch(path, params, apiKey) {
  const url = new URL(path, API_BASE_URL);
  appendParams(url.searchParams, params);

  const response = await fetch(url, {
    headers: {
      Authorization: apiKey,
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = payload.error || `Request failed with ${response.status}`;
    throw new Error(message);
  }

  return payload;
}

export async function getGamesForDate(date, apiKey) {
  return balldontlieFetch(
    "/nba/v1/games",
    { "dates[]": [date], per_page: 100 },
    apiKey,
  );
}

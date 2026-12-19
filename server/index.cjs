const express = require("express");
const path = require("node:path");
const { createOpenAI } = require("@ai-sdk/openai");
const { generateText, jsonSchema, Output } = require("ai");
const firebase = require("../src/utils/firebaseConfig.json");
const hostingOrigins = require("../src/utils/hostingOrigins.json");

const app = express();
const port = Number(process.env.PORT || 3001);
const buildPath = path.resolve(__dirname, "../build");

const movieRows = [
  ["Now Playing", "movie/now_playing"],
  ["Trending", "trending/movie/week"],
  ["Popular", "movie/popular"],
  ["Upcoming Movies", "movie/upcoming"],
  ["Horror", "discover/movie", { with_genres: "27" }],
];
const languages = { en: "en-US", ta: "ta-IN", es: "es-ES", fr: "fr-FR", ja: "ja-JP", ko: "ko-KR" };
const featuredSeries = {
  id: 66788,
  title: "13 Reasons Why",
  overview: "A high school student receives a box of cassette tapes from a classmate, uncovering the events that shaped her final weeks.",
  backdrop_path: "/c4CSgKL6QfkJxsWcGYDyTxpbzpW.jpg",
  poster_path: "/nel144y4dIOdFFid6twN5mAX9Yd.jpg",
  release_date: "2017-03-31",
  number_of_seasons: 4,
  media_type: "tv",
};
const recommendationSchema = jsonSchema({
  type: "object",
  properties: {
    movies: {
      type: "array",
      items: {
        type: "object",
        properties: { title: { type: "string" }, year: { type: "integer" } },
        required: ["title", "year"],
        additionalProperties: false,
      },
    },
  },
  required: ["movies"],
  additionalProperties: false,
});

function serviceError(status, message) {
  return Object.assign(new Error(message), { status });
}

const route = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const authenticate = route(async (req, res, next) => {
  const idToken = req.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!idToken) throw serviceError(401, "Please sign in to continue.");

  const url = new URL("https://identitytoolkit.googleapis.com/v1/accounts:lookup");
  url.searchParams.set("key", process.env.FIREBASE_WEB_API_KEY || firebase.apiKey);
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
    signal: AbortSignal.timeout(8000),
  });
  const data = await response.json();
  if (response.status === 400 && ["INVALID_ID_TOKEN", "TOKEN_EXPIRED", "USER_NOT_FOUND", "USER_DISABLED"].includes(data.error?.message)) {
    throw serviceError(401, "Your session has expired. Please sign in again.");
  }
  if (!response.ok) throw serviceError(502, "The sign-in service is unavailable.");
  const user = data.users?.[0];
  if (!user?.localId || user.disabled) throw serviceError(401, "Please sign in again.");
  res.locals.uid = user.localId;
  next();
});

async function tmdb(endpoint, params = {}, { detail = false } = {}) {
  const token = process.env.TMDB_READ_TOKEN;
  if (!token) throw serviceError(503, "Movie data is unavailable. Configure TMDB_READ_TOKEN on the server.");

  const url = new URL("https://api.themoviedb.org/3/" + endpoint);
  url.search = new URLSearchParams({ language: "en-US", ...params });
  const request = () => fetch(url.href, {
    headers: { Authorization: "Bearer " + token },
    signal: AbortSignal.timeout(8000),
  });
  const response = await request().catch((error) => {
    if (error.cause?.code !== "ECONNRESET") throw error;
    return request();
  });
  if (!response.ok) throw serviceError(502, "TMDB is unavailable or its access token is invalid.");
  const data = await response.json();
  return detail ? data : data.results ?? data.genres;
}

async function loadFeaturedSeries() {
  const series = await tmdb("tv/" + featuredSeries.id, {}, { detail: true });
  return {
    id: series.id,
    title: series.name,
    overview: series.overview,
    backdrop_path: series.backdrop_path ?? featuredSeries.backdrop_path,
    poster_path: series.poster_path ?? featuredSeries.poster_path,
    release_date: series.first_air_date,
    vote_average: series.vote_average,
    vote_count: series.vote_count,
    number_of_seasons: series.number_of_seasons,
    media_type: "tv",
  };
}

const recommendationCounts = new Map();
const quotaWindow = 60_000;
setInterval(() => recommendationCounts.clear(), quotaWindow).unref();

const normalizeTitle = (value) =>
  (value ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");

async function searchTitles(query, language) {
  const results = await tmdb("search/multi", { query, language, include_adult: "false" });
  return results
    .filter((item) => item.media_type === "movie" || item.media_type === "tv")
    .map((item) => item.media_type === "tv"
      ? { ...item, title: item.name, release_date: item.first_air_date }
      : item);
}

const genreHints = [
  [35, /\b(comedy|comedies|funny|laugh|feel.good|cheer me up|lighthearted)\b/i],
  [27, /\b(horror|scary|spooky|terrifying)\b/i],
  [10749, /\b(romance|romantic|love stories)\b/i],
  [28, /\b(action|fight|adrenaline)\b/i],
  [878, /\b(sci.fi|science fiction|space|futuristic)\b/i],
  [53, /\b(thrillers?|suspense|gripping)\b/i],
  [18, /\b(drama|sad|emotional|cry)\b/i],
  [10751, /\b(family|kids|children)\b/i],
  [16, /\b(animation|animated|cartoons?)\b/i],
  [9648, /\b(mystery|mysteries|mind.bending)\b/i],
];
const originalLanguages = { tamil:"ta", hindi:"hi", english:"en", telugu:"te", malayalam:"ml",
  kannada:"kn", korean:"ko", japanese:"ja", french:"fr", spanish:"es", chinese:"zh" };

async function discoverMatches(query, language) {
  const params = { language, include_adult: "false" };
  const similar = query.match(/\b(?:like|similar to)\s+(.+?)[?.!]*$/i);
  if (similar) {
    const [movie] = await tmdb("search/movie", { ...params, query: similar[1] });
    if (movie) return tmdb("movie/" + movie.id + "/recommendations", { language });
  }
  const person = query.match(/\b(starring|featuring|directed by|movies with|films with)\s+(.+?)[?.!]*$/i)
    || query.match(/^([\p{L} .'-]+?)\s+(?:movies|films)$/iu);
  const ids = genreHints.filter(([, pattern]) => pattern.test(query)).map(([id]) => id);
  const lang = query.toLowerCase().split(/\W+/).find(word => Object.hasOwn(originalLanguages, word));
  const year = query.match(/\b(?:19|20)\d{2}\b/)?.[0];
  if (lang) params.with_original_language = originalLanguages[lang];
  if (year) params.primary_release_year = year;
  if (person && (person[2] || (!ids.length && !lang))) {
    const name = person[2] || person[1];
    const people = await tmdb("search/person", { ...params, query: name });
    const match = people.find(p => normalizeTitle(p.name) === normalizeTitle(name));
    if (match) params[/directed by/i.test(person[1]) ? "with_crew" : "with_cast"] = match.id;
  }
  if (!ids.length) {
    const genres = await tmdb("genre/movie/list", { language });
    const words = " " + query.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ") + " ";
    for (const genre of genres) {
      if (words.includes(" " + genre.name.toLowerCase() + " ")) ids.push(genre.id);
    }
  }
  if (ids.length) params.with_genres = ids.join(",");
  if (Object.keys(params).length <= 2) return [];
  return tmdb("discover/movie", params);
}

async function generateRecommendations(query) {
  const provider = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const { output } = await generateText({
    model: provider.responses(process.env.OPENAI_MODEL || "gpt-5.4-mini"),
    system: "You recommend real feature films. Give up to five distinct matching movies with their official original release titles and release years. Return an empty list if the request is unrelated to movies or you cannot suggest a match.",
    prompt: query,
    output: Output.object({ schema: recommendationSchema }),
    providerOptions: { openai: { store: false } },
    maxOutputTokens: 1200,
    maxRetries: 0,
    abortSignal: AbortSignal.timeout(25000),
  });

  return output.movies.slice(0, 5);
}

async function recommendations(query, language) {
  const locale = languages[language];
  if (!process.env.TMDB_READ_TOKEN) {
    throw serviceError(503, "Movie data is unavailable. Configure TMDB_READ_TOKEN on the server.");
  }

  const titleMatches = await searchTitles(query, locale).catch(() => []);
  const title = normalizeTitle(query);
  const exactMatches = titleMatches.filter((item) =>
    [item.title, item.original_name, item.original_title].some((name) => name && normalizeTitle(name) === title)
  );
  if (exactMatches.length) return { movies: exactMatches, source: "catalog" };

  let suggestions;
  if (process.env.OPENAI_API_KEY) {
    try {
      suggestions = await generateRecommendations(query);
    } catch (error) {
      console.error("GPT recommendation request failed:", error.name, error.statusCode, error.data?.error?.code);
    }
  }
  const lookups = await Promise.allSettled((suggestions ?? []).map(async ({ title, year }) => {
    const results = await tmdb("search/movie", {
      query: title,
      year: String(year),
      language: locale,
      include_adult: "false",
    });
    const expected = normalizeTitle(title);
    return results.find((movie) =>
      [movie.title, movie.original_title].some((name) => normalizeTitle(name) === expected)
    );
  }));

  const matches = lookups.filter(result => result.status === "fulfilled").map(result => result.value);
  const movies = [...new Map(matches.filter(Boolean).map(movie => [movie.id, movie])).values()];
  if (movies.length) return { movies };

  const discovered = await discoverMatches(query, locale).catch(() => []);
  if (discovered.length) return { movies: discovered, source: "catalog" };
  if (titleMatches.length) return { movies: titleMatches, source: "catalog" };
  return { movies: await tmdb("movie/popular", { language: locale }), source: "popular" };
}

app.disable("x-powered-by");
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  res.vary("Origin");
  const origin = req.get("Origin");
  if (origin === hostingOrigins.firebase || origin === hostingOrigins.firebaseAlternate) {
    res.set("Access-Control-Allow-Origin", origin);
    if (req.method === "OPTIONS") {
      res.set("Access-Control-Allow-Methods", "GET, POST");
      res.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
      return res.sendStatus(204);
    }
  }
  next();
}, authenticate);

app.get("/api/catalog", route(async (req, res) => {
  const [rows, featured] = await Promise.all([
    Promise.all(movieRows.map(async ([title, endpoint, params]) => ({
      title,
      movies: await tmdb(endpoint, params),
    }))),
    loadFeaturedSeries().catch(() => featuredSeries),
  ]);
  res.json({ rows, featured });
}));

app.get(["/api/trailers/:id", "/api/trailers/:type/:id"], route(async (req, res) => {
  const type = req.params.type ?? "movie";
  if (type !== "movie" && type !== "tv") throw serviceError(400, "Invalid media type.");
  if (!/^\d+$/.test(req.params.id)) throw serviceError(400, "Invalid title ID.");
  const videos = await tmdb(type + "/" + req.params.id + "/videos");
  const trailers = videos.filter((video) =>
    video.site === "YouTube" && video.type === "Trailer" && /^[\w-]{11}$/.test(video.key)
  );
  const trailer = trailers.find((video) => video.official) ?? trailers[0];
  res.json({ key: trailer?.key ?? null });
}));

app.post("/api/recommendations", express.json({ limit: "4kb" }), route(async (req, res) => {
  const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
  const language = req.body?.language;
  if (!query || query.length > 300 || !Object.hasOwn(languages, language)) {
    throw serviceError(400, "Enter a movie request of 1–300 characters and choose a supported language.");
  }

  const uid = res.locals.uid;
  const count = recommendationCounts.get(uid) ?? 0;
  if (count >= 6) {
    res.set("Retry-After", "60");
    throw serviceError(429, "Too many recommendation requests. Try again in a minute.");
  }
  recommendationCounts.set(uid, count + 1);
  res.json(await recommendations(query, language));
}));

app.use("/api", (req, res) => res.status(404).json({ error: "API endpoint not found." }));
app.use(express.static(buildPath));
app.get(["/", "/browse", "/login"], (req, res) => res.sendFile(path.join(buildPath, "index.html")));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (!req.path.startsWith("/api/")) return next(error);

  const status = error.status || 502;
  if (error.type === "entity.parse.failed" || error.type === "entity.too.large") {
    return res.status(status).json({ error: "Invalid request body." });
  }
  if (!error.status) console.error("Movie service request failed:", error.name);
  res.status(status).json({ error: error.status ? error.message : "The movie service is unavailable. Please try again." });
});

if (require.main === module) {
  const host = process.env.HOST || "127.0.0.1";
  app.listen(port, host, () => console.log("Movie discovery app listening at http://" + host + ":" + port));
}

module.exports = app;

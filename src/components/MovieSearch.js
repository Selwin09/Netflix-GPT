import { useEffect, useRef, useState } from "react";
import { movieApi } from "../utils/movieApi";
import MovieList from "./MovieList";

const languages = {
  en: {
    name: "English", language: "Search language", heading: "Find movies and TV shows",
    placeholder: "Try feel-good comedies for a rainy evening",
    search: "Search", loading: "Searching…", results: "Recommended for you",
    empty: "No matches found. Try a different title or description.",
    fallback: "GPT is unavailable. TMDB search can still find titles and movie genres.",
    matches: "TMDB matches",
  },
  ta: {
    name: "தமிழ்", language: "தேடல் மொழி", heading: "திரைப்படங்களையும் தொடர்களையும் தேடுங்கள்",
    placeholder: "மழை மாலையில் பார்க்க நகைச்சுவைப் படங்கள்",
    search: "தேடு", loading: "தேடுகிறது…", results: "உங்களுக்கான பரிந்துரைகள்",
    empty: "பொருத்தமான முடிவுகள் கிடைக்கவில்லை. வேறு தலைப்பு அல்லது விளக்கத்தை முயற்சிக்கவும்.",
    fallback: "GPT தற்போது கிடைக்கவில்லை. தலைப்பு மற்றும் வகையின் அடிப்படையில் TMDB முடிவுகளைக் காட்டுகிறது.",
    matches: "TMDB முடிவுகள்",
  },
  es: {
    name: "Español", language: "Idioma de búsqueda", heading: "Busca películas y series",
    placeholder: "Prueba comedias ligeras para una tarde lluviosa",
    search: "Buscar", loading: "Buscando…", results: "Recomendadas para ti",
    empty: "No hay coincidencias. Prueba con otro título o descripción.",
    fallback: "GPT no está disponible. TMDB muestra coincidencias por título o género.",
    matches: "Resultados de TMDB",
  },
  fr: {
    name: "Français", language: "Langue de recherche", heading: "Recherchez des films et des séries",
    placeholder: "Essayez des comédies légères pour une soirée pluvieuse",
    search: "Rechercher", loading: "Recherche en cours…", results: "Recommandations",
    empty: "Aucun résultat. Essayez un autre titre ou une autre description.",
    fallback: "GPT est indisponible. Voici les résultats TMDB par titre ou par genre.",
    matches: "Résultats TMDB",
  },
  ja: {
    name: "日本語", language: "検索言語", heading: "映画やテレビ番組を探す",
    placeholder: "雨の夜に楽しめるコメディ映画",
    search: "検索", loading: "検索中…", results: "おすすめ",
    empty: "該当する作品がありません。別のタイトルや説明で検索してください。",
    fallback: "GPTを利用できないため、作品名またはジャンルで検索したTMDBの結果を表示しています。",
    matches: "TMDBの検索結果",
  },
  ko: {
    name: "한국어", language: "검색 언어", heading: "영화와 TV 프로그램 찾기",
    placeholder: "비 오는 저녁에 볼 가벼운 코미디 영화",
    search: "검색", loading: "검색 중…", results: "추천 작품",
    empty: "일치하는 작품이 없습니다. 다른 제목이나 설명으로 검색해 보세요.",
    fallback: "GPT를 사용할 수 없어 제목 또는 장르로 검색한 TMDB 결과를 표시합니다.",
    matches: "TMDB 검색 결과",
  },
};

export default function MovieSearch({ onSelect }) {
  const [language, setLanguage] = useState("en");
  const [query, setQuery] = useState("");
  const [result, setResult] = useState({});
  const request = useRef(null);
  const copy = languages[language];

  useEffect(() => () => request.current?.abort(), []);

  async function search(event) {
    event.preventDefault();
    if (!query.trim() || request.current) return;

    const controller = new AbortController();
    request.current = controller;
    setResult({ loading: true });
    try {
      const data = await movieApi("recommendations", {
        method: "POST",
        body: JSON.stringify({ query: query.trim(), language }),
        signal: controller.signal,
      });
      setResult({ movies: data.movies, source: data.source });
    } catch (error) {
      if (!controller.signal.aborted) setResult({ error: error.message });
    } finally {
      request.current = null;
    }
  }

  function changeLanguage(event) {
    setLanguage(event.target.value);
    setResult({});
  }

  return (
    <section lang={language} className="mx-auto min-h-[80vh] max-w-5xl px-5 pb-12 pt-16 sm:px-10 sm:pt-24">
      <h1 className="mb-6 text-3xl font-semibold sm:text-5xl">{copy.heading}</h1>
      <form onSubmit={search} className="mb-10 space-y-4 rounded-2xl border border-zinc-700 bg-zinc-900 p-5">
        <label className="flex flex-wrap items-center gap-3 text-sm text-zinc-300">
          {copy.language}
          <select value={language} onChange={changeLanguage} disabled={result.loading} className="min-h-11 rounded-md bg-zinc-800 px-2 text-base text-white">
            {Object.entries(languages).map(([code, entry]) => <option key={code} value={code}>{entry.name}</option>)}
          </select>
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="search" required maxLength={300} value={query}
            aria-label={copy.heading} placeholder={copy.placeholder}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-base"
          />
          <button type="submit" disabled={result.loading || !query.trim()} className="rounded-lg bg-red-700 px-5 py-3 font-semibold text-white disabled:opacity-50">
            {copy.search}
          </button>
        </div>
      </form>
      {result.loading && <p role="status">{copy.loading}</p>}
      {result.error && <p role="alert" className="text-red-300">{result.error}</p>}
      {result.source === "tmdb" && <p role="status" className="mb-4 text-zinc-300">{copy.fallback}</p>}
      {result.movies?.length === 0 && <p role="status">{copy.empty}</p>}
      {result.movies?.length > 0 && (
        <MovieList title={result.source ? copy.matches : copy.results} movies={result.movies} onSelect={onSelect} />
      )}
    </section>
  );
}

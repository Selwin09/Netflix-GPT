import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Header from "./Header";
import MovieList from "./MovieList";
import MovieSearch from "./MovieSearch";
import MovieTrailer from "./MovieTrailer";
import { imageUrl } from "../utils/movieApi";
import { loadCatalog } from "../utils/moviesSlice";

function FeaturedMovie({ movie, onWatch, onDetails }) {
  const artwork = movie.backdrop_path || movie.poster_path;
  const year = movie.release_date?.slice(0, 4);
  const isSeries = movie.media_type === "tv";
  const hasBanner = isSeries && movie.id === 66788;
  const rating = movie.vote_count > 0 && Number.isFinite(movie.vote_average)
    ? movie.vote_average.toFixed(1)
    : null;

  return (
    <section
      aria-labelledby="featured-title"
      className={hasBanner
        ? "mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] border border-white/10 bg-zinc-900 shadow-2xl shadow-black/40"
        : "relative isolate mx-auto grid min-h-[30rem] max-w-[112rem] items-end overflow-hidden rounded-[1.75rem] border border-white/10 bg-zinc-900 shadow-2xl shadow-black/40 sm:min-h-[38rem] lg:min-h-[clamp(40rem,77svh,58rem)]"}
    >
      {hasBanner && (
        <img
          src="/13-reasons-why-banner-4k.jpg"
          srcSet="/13-reasons-why-banner-mobile.jpg 768w, /13-reasons-why-banner-4k.jpg 3840w"
          sizes="(min-width: 1380px) 1280px, (min-width: 640px) calc(100vw - 3.5rem), calc(100vw - 2rem)"
          width={3840}
          height={2160}
          fetchPriority="high"
          alt=""
          className="block h-auto w-full"
        />
      )}
      {!hasBanner && artwork && (
        <img
          src={imageUrl(artwork, movie.backdrop_path ? "w1280" : "w500")}
          srcSet={movie.backdrop_path
            ? imageUrl(artwork, "w780") + " 780w, " + imageUrl(artwork, "w1280") + " 1280w"
            : undefined}
          sizes="(min-width: 1920px) 1792px, 100vw"
          fetchPriority="high"
          alt=""
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[62%_35%]"
        />
      )}
      {!hasBanner && (
        <>
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-zinc-950 via-zinc-950/55 to-transparent" />
          <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-zinc-950/95 via-zinc-950/35 to-transparent lg:block" />
        </>
      )}

      <div className={hasBanner ? "px-6 py-7 sm:px-10 lg:px-14" : "w-full px-6 pb-7 pt-32 sm:px-10 sm:pb-10 lg:px-14 lg:pb-14"}>
        <div className="max-w-[52rem] border-l-2 border-red-400 pl-4 sm:pl-7">
          <h1 id="featured-title" className={hasBanner
            ? "sr-only"
            : "break-words text-4xl font-black leading-[0.98] tracking-tight sm:text-6xl lg:text-[clamp(4rem,6vw,7rem)]"}>
            {movie.title}
          </h1>
          {(isSeries || year || rating) && (
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold text-zinc-200 sm:text-base">
              {isSeries && <span>TV series</span>}
              {year && <span>{year}</span>}
              {movie.number_of_seasons > 0 && (
                <span>{movie.number_of_seasons} {movie.number_of_seasons === 1 ? "season" : "seasons"}</span>
              )}
              {rating && <span className="rounded-md bg-black/45 px-2.5 py-1 text-red-200">TMDB {rating}/10</span>}
            </div>
          )}
          {movie.overview && (
            <p className="mt-4 line-clamp-3 max-w-xl text-base leading-relaxed text-zinc-200 sm:text-lg">
              {movie.overview}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={onWatch} className="inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              <span aria-hidden="true" className="h-0 w-0 border-y-[0.35rem] border-l-[0.6rem] border-y-transparent border-l-current" />
              Watch trailer
            </button>
            <button type="button" onClick={onDetails} className="min-h-12 rounded-xl border border-white/40 bg-black/40 px-5 py-3 font-semibold backdrop-blur-sm hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              {isSeries ? "Series details" : "Movie details"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Browse() {
  const dispatch = useDispatch();
  const { rows, featured: featuredSeries, status, error } = useSelector((state) => state.movies);
  const [showSearch, setShowSearch] = useState(false);
  const [selection, setSelection] = useState(null);
  const nowPlaying = rows.find((row) => row.movies.length)?.movies ?? [];
  const featured = featuredSeries ?? nowPlaying.find((movie) => movie.backdrop_path) ?? nowPlaying[0];
  const showTrailer = useCallback((movie) => setSelection({ movie, play: true }), []);
  const showDetails = useCallback((movie) => setSelection({ movie, play: false }), []);

  function showDashboard(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setShowSearch(false);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    if (status === "idle") dispatch(loadCatalog());
  }, [dispatch, status]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Header
        showSearch={showSearch}
        onToggleSearch={() => setShowSearch((open) => !open)}
        onBrowse={showDashboard}
      />
      <main>
        <div id="movie-search" hidden={!showSearch}>
          <MovieSearch onSelect={showDetails} popular={rows.find(row => row.title === "Popular")?.movies} />
        </div>
        {!showSearch && (
          <>
            {featured && (
              <div className="px-4 pt-4 sm:px-7 sm:pt-6 xl:px-12">
                <FeaturedMovie
                  movie={featured}
                  onWatch={() => showTrailer(featured)}
                  onDetails={() => showDetails(featured)}
                />
              </div>
            )}
            <div className="mx-auto max-w-[118rem] space-y-8 px-5 py-8 sm:px-8 xl:px-12">
              {(status === "idle" || status === "loading") && <p role="status">Loading movies…</p>}
              {status === "error" && (
                <div role="alert">
                  <p>{error}</p>
                  <button type="button" className="mt-2 underline" onClick={() => dispatch(loadCatalog())}>Retry</button>
                </div>
              )}
              {status === "ready" && !featured && <p>No movies are available right now.</p>}
              {rows.map((row) => <MovieList key={row.title} title={row.title} movies={row.movies} onSelect={showDetails} />)}
            </div>
          </>
        )}
        {selection && (
          <MovieTrailer
            key={`${selection.movie.media_type ?? "movie"}:${selection.movie.id}`}
            movie={selection.movie}
            playOnOpen={selection.play}
            onClose={() => setSelection(null)}
          />
        )}
      </main>
      <footer className="px-5 pb-6 text-center text-xs text-zinc-400">
        Movie data and artwork provided by TMDB. This product is not endorsed or certified by TMDB.
      </footer>
    </div>
  );
}

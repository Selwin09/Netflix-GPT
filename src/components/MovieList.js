import { memo } from "react";
import { imageUrl } from "../utils/movieApi";

function MovieList({ title, movies, onSelect }) {
  if (!movies.length) return null;

  return (
    <section aria-label={title} className="space-y-4">
      <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>
      <ul className="flex snap-x gap-3 overflow-x-auto overscroll-x-contain px-1 pb-4 pt-1 sm:gap-4">
        {movies.map((movie) => (
          <li key={`${movie.media_type ?? "movie"}:${movie.id}`} className="w-[clamp(6.5rem,31vw,8rem)] shrink-0 snap-start sm:w-40">
            <button
              type="button"
              onClick={() => onSelect(movie)}
              className="block w-full rounded-xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
            >
              <div className="grid aspect-[2/3] place-items-center overflow-hidden rounded-xl bg-zinc-800 p-0 text-center text-sm text-zinc-300">
                {movie.poster_path ? (
                  <img className="h-full w-full object-cover" src={imageUrl(movie.poster_path)} alt="" loading="lazy" />
                ) : (
                  <span className="p-3">{movie.title}</span>
                )}
              </div>
              <span className="mt-2 block text-sm font-medium">{movie.title}</span>
              {movie.release_date && <span className="text-xs text-zinc-400">{movie.release_date.slice(0, 4)}</span>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default memo(MovieList);

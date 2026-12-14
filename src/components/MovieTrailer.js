import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { imageUrl } from "../utils/movieApi";
import { loadTrailer } from "../utils/moviesSlice";

export default function MovieTrailer({ movie, onClose, playOnOpen }) {
  const dialog = useRef(null);
  const dispatch = useDispatch();
  const mediaType = movie.media_type === "tv" ? "tv" : "movie";
  const trailerId = mediaType === "tv" ? "tv/" + movie.id : String(movie.id);
  const watchUrl = "https://www.themoviedb.org/" + mediaType + "/" + movie.id + "/watch";
  const trailer = useSelector((state) => state.movies.trailers[trailerId]);
  const [showTrailer, setShowTrailer] = useState(playOnOpen);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (showTrailer) dispatch(loadTrailer(trailerId));
  }, [dispatch, trailerId, showTrailer]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="trailer-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-3xl overflow-y-auto overscroll-contain rounded-2xl bg-zinc-900 p-3 text-white backdrop:bg-black/80 sm:max-h-[90dvh] sm:w-11/12 sm:p-7"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id="trailer-title" className="min-w-0 break-words text-xl font-semibold sm:text-2xl">{movie.title}</h2>
        <button type="button" onClick={onClose} className="min-h-11 shrink-0 rounded-lg border border-zinc-600 px-3 py-2">
          Close
        </button>
      </div>
      {showTrailer && trailer?.key && (
        <div className="relative aspect-video min-h-[220px] w-full overflow-hidden rounded-lg bg-black sm:max-h-[max(220px,calc(100dvh-9rem))]">
          <iframe
            className="absolute inset-0 block h-full w-full"
            title={movie.title + " trailer"}
            referrerPolicy="strict-origin-when-cross-origin"
            src={"https://www.youtube-nocookie.com/embed/" + trailer.key + "?autoplay=1&mute=1&playsinline=1"}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      )}
      {showTrailer && (!trailer || trailer.status === "loading") && <p role="status">Loading trailer…</p>}
      {showTrailer && trailer?.status === "ready" && !trailer.key && <p>No trailer is available.</p>}
      {showTrailer && trailer?.status === "error" && (
        <div role="alert">
          <p>{trailer.error}</p>
          <button type="button" className="mt-2 underline" onClick={() => dispatch(loadTrailer(trailerId))}>
            Retry
          </button>
        </div>
      )}
      <div className="mt-4 flex items-start gap-4">
        {!showTrailer && movie.poster_path && (
          <img src={imageUrl(movie.poster_path)} alt="" className="hidden w-28 shrink-0 rounded-lg sm:block" />
        )}
        <div>
          {!showTrailer && movie.release_date && <p className="text-sm text-zinc-400">{movie.release_date.slice(0, 4)}</p>}
          {movie.overview && <p className="leading-relaxed text-zinc-300">{movie.overview}</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={watchUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-xl bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800">
              Where to watch
            </a>
            {!showTrailer && (
              <button type="button" onClick={() => setShowTrailer(true)} className="min-h-11 rounded-xl border border-zinc-600 px-4 py-2 font-semibold hover:bg-zinc-800">
                Watch trailer
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

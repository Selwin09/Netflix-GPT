import { signOut } from "firebase/auth";
import { auth } from "../utils/firebase";
import { useSelector } from "react-redux";
import { useState } from "react";
import { Link } from "react-router-dom";
import { brandName, isLocalDemo } from "../utils/siteBrand";

const Header = ({ showSearch, onToggleSearch, onBrowse, loginPage = false }) => {
  const user = useSelector((state) => state.user);
  const [signOutError, setSignOutError] = useState(false);
  const handleSignOut = async () => {
    setSignOutError(false);
    try {
      await signOut(auth);
    } catch {
      setSignOutError(true);
    }
  };

  return (
    <header className={`relative z-10 flex items-center justify-between gap-3 px-5 py-4 sm:px-10 ${loginPage ? "" : "border-b border-zinc-800 bg-zinc-950"}`}>
        <Link
          to="/browse"
          onClick={onBrowse}
          aria-label={brandName + " dashboard"}
          className="rounded-sm text-lg font-semibold tracking-tight text-white hover:text-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-xl"
        >
          {isLocalDemo ? <>Netflix <span className="text-red-400">GPT</span></> : <>Cinema <span className="text-red-400">GPT</span></>}
        </Link>
      <div className="flex items-center gap-3">
      {onToggleSearch && (
        <button
          type="button"
          onClick={onToggleSearch}
          aria-label="Movie search"
          aria-expanded={showSearch}
          aria-controls="movie-search"
          title={showSearch ? "Return to movie browsing" : "Search movies"}
          className="grid h-11 w-11 place-items-center rounded-full border border-zinc-600 text-white hover:border-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span aria-hidden="true" className="relative h-[1.05rem] w-[1.05rem] -translate-x-0.5 -translate-y-0.5 rounded-full border-2 border-current after:absolute after:left-[0.65rem] after:top-[0.65rem] after:h-0.5 after:w-2 after:origin-left after:rotate-45 after:rounded-full after:bg-current" />
        </button>
      )}
      {user ? (
        <details className="group relative">
          <summary
            aria-label="Account options"
            className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-white/20 bg-neutral-950/80 p-1.5 pr-3 text-white shadow-lg hover:border-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden"
          >
            <img
              alt=""
              src="https://i.pinimg.com/564x/1b/a2/e6/1ba2e6d1d4874546c70c91f1024e17fb.jpg"
              className="h-8 w-8 rounded-md"
            />
            <span
              aria-hidden="true"
              className="h-2 w-2 -translate-y-0.5 rotate-45 border-b-2 border-r-2 border-current transition-transform group-open:translate-y-0.5 group-open:rotate-[225deg]"
            />
          </summary>
          <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-white/15 bg-neutral-950 p-2 text-sm text-white shadow-xl">
            {(user.displayName || user.email) && (
              <p className="mb-1 truncate border-b border-white/10 px-3 py-2 text-neutral-300">
                {user.displayName || user.email}
              </p>
            )}
            <button
              type="button"
              className="w-full rounded-md px-3 py-2.5 text-left font-medium hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              onClick={handleSignOut}
            >
              Sign Out
            </button>
            {signOutError && <p role="alert" className="px-3 py-2 text-red-300">Could not sign out. Try again.</p>}
          </div>
        </details>
      ) : !loginPage && (
        <Link to="/login" className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg border border-zinc-700 px-3 text-sm font-semibold hover:border-red-400">
          Sign in
        </Link>
      )}
      </div>
    </header>
  );
};

export default Header;

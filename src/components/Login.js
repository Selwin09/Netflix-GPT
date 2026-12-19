import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  createUserWithEmailAndPassword,
  signInAnonymously,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "../utils/firebase";
import { brandName } from "../utils/siteBrand";
import { addUser } from "../utils/userSlice";

const field = "mt-1 block w-full rounded-lg border border-zinc-600 bg-zinc-900 px-3 py-3 text-base text-white focus:outline-2 focus:outline-red-400";
const primary = "w-full rounded-xl bg-red-700 px-4 py-3 font-semibold text-white hover:bg-red-800 disabled:opacity-60";

export default function Login({ landing = false }) {
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [profileWarning, setProfileWarning] = useState(false);

  // Body owns the auth listener. Wait for Redux before opening the protected route.
  if (user && !busy && !profileWarning) return <Navigate to="/browse" replace />;

  async function enterGuest() {
    if (busy || auth.currentUser) return;
    setBusy("guest");
    setError("");
    try {
      await signInAnonymously(auth);
    } catch (err) {
      setError(err.code === "auth/operation-not-allowed"
        ? "Guest access is disabled. The project owner needs to enable anonymous sign-in."
        : "Guest access is unavailable. Check your connection and try again.");
    } finally {
      setBusy("");
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || auth.currentUser) return;
    const data = new FormData(event.currentTarget);
    const email = data.get("email").trim();
    const password = data.get("password");
    const name = signup ? data.get("displayName").trim() : "";
    if (signup && !name) return setError("Enter a display name.");
    setBusy("account");
    setError("");
    try {
      if (signup) {
        const { user: account } = await createUserWithEmailAndPassword(auth, email, password);
        try {
          await updateProfile(account, { displayName: name });
          if (auth.currentUser?.uid === account.uid) {
            dispatch(addUser({ uid: account.uid, email: account.email, displayName: name, isAnonymous: false }));
          }
        } catch {
          setProfileWarning(true);
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      const messages = {
        "auth/network-request-failed": "Check your internet connection and try again.",
        "auth/too-many-requests": "Too many attempts. Please try again later.",
        "auth/weak-password": "Choose a stronger, unique password.",
        "auth/password-does-not-meet-requirements": "Choose a longer password with mixed letters, numbers and symbols.",
      };
      setError(messages[err.code] || (signup
        ? "Could not create your account. Check your details or try signing in."
        : "Could not sign in. Check your Cinema GPT email and password."));
    } finally {
      setBusy("");
    }
  }

  if (profileWarning) {
    return (
      <main className="min-h-screen bg-zinc-950 p-8 text-white">
        <p role="status">Your account was created, but your display name could not be saved.</p>
        <button className="mt-4 underline" onClick={() => setProfileWarning(false)}>Continue</button>
      </main>
    );
  }

  return (
    <main className="auth-page relative isolate grid min-h-[100dvh] place-items-center bg-zinc-950 px-4 py-16 text-white lg:py-4">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center" style={{ backgroundImage: "url(/cinema-gpt-poster-wall.jpg)" }}>
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-black via-black/60 to-transparent" />
      </div>
      <Link to="/" className="absolute left-5 top-4 text-xl font-bold sm:left-10">Cinema <span className="text-red-400">GPT</span></Link>
      <section aria-labelledby={landing ? "title" : "account-title"} className="w-full max-w-md rounded-2xl bg-black/85 p-5 shadow-xl sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-red-400">Portfolio demo by Selwin J</p>
        {landing && <>
        <h1 id="title" className="mt-3 text-4xl font-bold tracking-tight">{brandName}</h1>
        <p className="mb-6 mt-3 text-zinc-300">
          An independent movie and TV discovery project. Explore titles and trailers without entering an email or password.
        </p>
        </>}
        <div className={landing ? "" : "mt-3"}>
        <button type="button" className={primary} onClick={enterGuest} disabled={!!busy}>
          {busy === "guest" ? "Opening demo…" : "Continue as guest"}
        </button>
        </div>
        {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
        {landing ? (
          busy ? null : <Link className="mt-5 block text-center underline" to="/login">Sign in or create a Cinema GPT account</Link>
        ) : (
          <form key={String(signup)} onSubmit={submit} className="mt-4 border-t border-zinc-700 pt-3">
            <fieldset disabled={!!busy} className="min-w-0 space-y-2">
              <legend id="account-title" className="text-lg font-semibold">{signup ? "Create a Cinema GPT account" : "Sign in to Cinema GPT"}</legend>
              <p className="text-sm text-zinc-400">Use only a dedicated demo password. This app is unaffiliated with streaming services.</p>
              {signup && <label className="block">Display name
                <input className={field} name="displayName" autoComplete="nickname" required maxLength={60} />
              </label>}
              <label className="block">Email address
                <input className={field} name="email" type="email" autoComplete="username" required />
              </label>
              <label className="block">Password
                <input className={field} name="password" type="password" required minLength={signup ? 8 : undefined}
                  autoComplete={signup ? "new-password" : "current-password"} />
              </label>
              <button className="w-full rounded-xl border border-zinc-500 py-3 hover:bg-zinc-800" type="submit">
                {busy === "account" ? "Please wait…" : signup ? "Create account" : "Sign in"}
              </button>
              <button type="button" className="underline" onClick={() => {
                setError("");
                setSignup(!signup);
              }}>{signup ? "Already registered? Sign in" : "Create a new account"}</button>
            </fieldset>
          </form>
        )}
      </section>
    </main>
  );
}

import Browse from "./Browse";
import Login from "./Login";
import { createBrowserRouter, Link, Navigate, RouterProvider } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../utils/firebase";
import { useDispatch, useSelector } from "react-redux";
import { addUser, removeUser } from "../utils/userSlice";
import { isLocalDemo } from "../utils/siteBrand";

function ProtectedBrowse() {
  const user = useSelector((state) => state.user);
  return user ? <Browse key={user.uid} /> : <Navigate to={isLocalDemo ? "/login" : "/"} replace />;
}

function Landing() {
  const user = useSelector((state) => state.user);
  if (user) return <Navigate to="/browse" replace />;

  return (
    <main className="grid min-h-[100svh] place-items-center bg-zinc-950 px-6 py-12 text-white">
      <div className="mx-auto w-full max-w-xl text-center">
        <img src="/cinema-gpt-icon-192.png" width="88" height="88" alt="" className="mx-auto mb-6 rounded-2xl border border-red-400/20" />
        <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">Cinema <span className="text-red-400">GPT</span></h1>
        <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-zinc-300">
          An independent movie and TV discovery app. Explore titles, watch trailers, and find where to stream.
        </p>
        <Link to="/login" className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-red-700 px-6 py-3 font-semibold text-white hover:bg-red-800">
          Sign in to Cinema GPT
        </Link>
      </div>
    </main>
  );
}

const router = createBrowserRouter([
  { path: "/", element: isLocalDemo ? <Login /> : <Landing /> },
  { path: "/browse", element: <ProtectedBrowse /> },
  { path: "/login", element: <Login /> },
  { path: "*", element: <Navigate to="/" replace /> },
]);

export default function Body() {
  const dispatch = useDispatch();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      if (user) {
        const { uid, email, displayName } = user;
        dispatch(addUser({ uid, email, displayName }));
      } else {
        dispatch(removeUser());
      }
      setReady(true);
    });
  }, [dispatch]);

  return ready ? <RouterProvider router={router} /> : (
    <p role="status" className="min-h-screen bg-zinc-950 p-8 text-white">
      Checking your session…
    </p>
  );
}

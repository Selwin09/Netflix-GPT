import Browse from "./Browse";
import Login from "./Login";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../utils/firebase";
import { useDispatch, useSelector } from "react-redux";
import { addUser, removeUser } from "../utils/userSlice";

function ProtectedBrowse() {
  const user = useSelector((state) => state.user);
  return user ? <Browse key={user.uid} /> : <Navigate to="/" replace />;
}

const router = createBrowserRouter([
  { path: "/", element: <Login key="home" landing /> },
  { path: "/browse", element: <ProtectedBrowse /> },
  { path: "/login", element: <Login key="login" /> },
  { path: "*", element: <Navigate to="/" replace /> },
]);

export default function Body() {
  const dispatch = useDispatch();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      if (user) {
        const { uid, email, displayName } = user;
        dispatch(addUser({
          uid,
          email,
          displayName: user.isAnonymous ? "Guest" : displayName,
          isAnonymous: user.isAnonymous,
        }));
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

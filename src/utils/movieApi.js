import { auth } from "./firebase";
import hostingOrigins from "./hostingOrigins.json";

const { firebase, firebaseAlternate, vercel } = hostingOrigins;
const apiOrigin = [firebase, firebaseAlternate].includes(window.location.origin) ? vercel : "";

export async function movieApi(path, options = {}) {
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in to continue.");

  const token = await user.getIdToken();
  const response = await fetch(apiOrigin + "/api/" + path, {
    ...options,
    headers: {
      Authorization: "Bearer " + token,
      ...(options.body && { "Content-Type": "application/json" }),
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error || "The movie service is unavailable. Please try again.");
  }
  return data;
}

export const imageUrl = (path, size = "w342") =>
  path ? "https://image.tmdb.org/t/p/" + size + path : undefined;
